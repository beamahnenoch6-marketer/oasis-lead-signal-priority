// @vitest-environment node
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { testDb } from "../test/db";

let db: PGlite;
beforeAll(async () => {
  db = await testDb();
}, 60_000);

async function seedShortlist() {
  const ids = { partner: randomUUID(), client: randomUUID(), job: randomUUID(), candidate: randomUUID(), shortlist: randomUUID(), creator: randomUUID() };
  await db.query("INSERT INTO public.partners (id,name,slug) VALUES ($1,$2,$3)", [ids.partner, "Test Staffing Agency", `agency-${ids.partner}`]);
  await db.query("INSERT INTO public.recruit_clients (id,partner_id,name) VALUES ($1,$2,$3)", [ids.client, ids.partner, "Harbour Hotel"]);
  await db.query("INSERT INTO public.recruit_jobs (id,partner_id,client_id,title) VALUES ($1,$2,$3,$4)", [ids.job, ids.partner, ids.client, "Room attendant"]);
  await db.query("INSERT INTO public.recruit_candidates (id,partner_id,job_id,name,stage) VALUES ($1,$2,$3,$4,$5)", [ids.candidate, ids.partner, ids.job, "Ama Applicant", "interview"]);
  await db.query("INSERT INTO public.hr_shortlists (id,partner_id,token,title,client_id,job_id,candidate_ids,created_by,expires_at) VALUES ($1,$2,$3,$4,$5,$6,ARRAY[$7]::uuid[],$8,$9)", [ids.shortlist, ids.partner, randomUUID().replaceAll("-", ""), "Hotel staff", ids.client, ids.job, ids.candidate, ids.creator, "2099-01-01T00:00:00Z"]);
  return ids;
}

async function approve(ids: Awaited<ReturnType<typeof seedShortlist>>) {
  await db.query("INSERT INTO public.hr_shortlist_decisions (shortlist_id,partner_id,candidate_id,decision) VALUES ($1,$2,$3,$4) ON CONFLICT (shortlist_id,candidate_id) DO UPDATE SET decision = EXCLUDED.decision, updated_at = now()", [ids.shortlist, ids.partner, ids.candidate, "approve"]);
}

describe("Employer-approved candidates are recorded as hired", () => {
  it("An employer approval creates an active placement and marks the candidate Hired", async () => {
    const ids = await seedShortlist();
    await approve(ids);
    const candidate = await db.query<{ stage: string }>("SELECT stage FROM public.recruit_candidates WHERE id = $1", [ids.candidate]);
    const employee = await db.query<{ name: string; role: string; client_id: string; status: string; start_date: string | null }>("SELECT name,role,client_id,status,start_date FROM public.recruit_employees WHERE partner_id = $1 AND candidate_id = $2", [ids.partner, ids.candidate]);
    const event = await db.query<{ outcome: string }>("SELECT outcome FROM public.hr_hiring_events WHERE partner_id = $1 AND candidate_id = $2 AND kind = 'employer_interview'", [ids.partner, ids.candidate]);
    expect(candidate.rows[0]?.stage).toBe("placed");
    expect(employee.rows).toHaveLength(1);
    expect(employee.rows[0]).toMatchObject({ name: "Ama Applicant", role: "Room attendant", client_id: ids.client, status: "active" });
    expect(employee.rows[0]?.start_date).not.toBeNull();
    expect(event.rows[0]?.outcome).toBe("hired");
  });

  it("Repeated employer approval never creates a second employment record", async () => {
    const ids = await seedShortlist();
    await approve(ids);
    await approve(ids);
    const employees = await db.query<{ count: number }>("SELECT COUNT(*)::int AS count FROM public.recruit_employees WHERE partner_id = $1 AND candidate_id = $2", [ids.partner, ids.candidate]);
    const events = await db.query<{ count: number }>("SELECT COUNT(*)::int AS count FROM public.hr_hiring_events WHERE partner_id = $1 AND candidate_id = $2 AND kind = 'employer_interview' AND outcome = 'hired'", [ids.partner, ids.candidate]);
    expect(employees.rows[0]?.count).toBe(1);
    expect(events.rows[0]?.count).toBe(1);
  });
});
