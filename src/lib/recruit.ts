import { z } from "zod";

export const candidateStages = [
  { key: "new", label: "New" }, { key: "screening", label: "Screening" }, { key: "interview", label: "Interview" },
  { key: "offer", label: "Offer" }, { key: "placed", label: "Placed" }, { key: "rejected", label: "Not suitable" },
] as const;
export const jobStatuses = ["open", "on_hold", "filled", "closed"] as const;
export const jobTypes = ["full_time", "part_time", "contract", "temporary", "internship"] as const;
export const formKinds = [
  { key: "application", label: "Job application", hint: "Applicants become candidates automatically" },
  { key: "client", label: "Client request", hint: "Companies request staff; they appear as client leads" },
  { key: "general", label: "General form", hint: "Onboarding, feedback, timesheets and more" },
] as const;
export const fieldTypes = ["text", "email", "phone", "textarea", "number", "date", "select"] as const;
export const label = (v: string) => v.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const t = (n: number) => z.string().trim().max(n);
const opt = (n: number) => t(n).optional().nullable().transform((v) => (v ? v : null));
const id = z.string().uuid().optional().nullable().transform((v) => v ?? null);

export const clientSchema = z.object({ id: z.string().uuid().optional(), name: t(150).min(1, "Add the company name"), contact_name: opt(120), email: opt(200), phone: opt(40), industry: opt(100), status: z.enum(["lead", "active", "inactive"]).default("active"), notes: opt(2000) });
export const jobSchema = z.object({ id: z.string().uuid().optional(), client_id: id, title: t(150).min(1, "Add the job title"), location: opt(150), job_type: z.enum(jobTypes).default("full_time"), openings: z.coerce.number().int().min(1).max(10000).default(1), salary: opt(100), description: opt(4000), status: z.enum(jobStatuses).default("open") });
export const candidateSchema = z.object({ id: z.string().uuid().optional(), job_id: id, name: t(150).min(1, "Add the candidate's name"), email: opt(200), phone: opt(40), skills: opt(1000), experience: opt(2000), source: opt(100), stage: z.enum(["new", "screening", "interview", "offer", "placed", "rejected"]).default("new"), notes: opt(4000) });
export const employeeSchema = z.object({ id: z.string().uuid().optional(), candidate_id: id, client_id: id, job_id: id, name: t(150).min(1, "Add the employee's name"), role: opt(150), email: opt(200), phone: opt(40), start_date: opt(10), end_date: opt(10), pay_rate: z.coerce.number().min(0).max(1e9).optional().nullable(), bill_rate: z.coerce.number().min(0).max(1e9).optional().nullable(), status: z.enum(["active", "on_leave", "ended"]).default("active"), notes: opt(2000) });
export const formFieldSchema = z.object({ id: z.string().regex(/^[a-z0-9_]{1,40}$/), label: t(120).min(1), type: z.enum(fieldTypes), required: z.boolean().default(false), options: z.array(t(80)).max(30).optional() });
export const formSchema = z.object({ id: z.string().uuid().optional(), title: t(150).min(1, "Add a form title"), description: opt(1000), kind: z.enum(["application", "client", "general"]), job_id: id, active: z.boolean().default(true), fields: z.array(formFieldSchema).min(1).max(40) });
export type FormField = z.infer<typeof formFieldSchema>;

export const formTemplates: Record<string, FormField[]> = {
  application: [
    { id: "name", label: "Full name", type: "text", required: true }, { id: "email", label: "Email", type: "email", required: true },
    { id: "phone", label: "Phone number", type: "phone", required: true }, { id: "skills", label: "Key skills", type: "textarea", required: false },
    { id: "experience", label: "Work experience", type: "textarea", required: false }, { id: "cv_link", label: "Link to CV (Google Drive, Dropbox…)", type: "text", required: false },
  ],
  client: [
    { id: "company", label: "Company name", type: "text", required: true }, { id: "name", label: "Your name", type: "text", required: true },
    { id: "email", label: "Email", type: "email", required: true }, { id: "phone", label: "Phone number", type: "phone", required: true },
    { id: "role_needed", label: "Role(s) you need", type: "text", required: true }, { id: "headcount", label: "How many people?", type: "number", required: false },
    { id: "details", label: "Details", type: "textarea", required: false },
  ],
  general: [{ id: "name", label: "Full name", type: "text", required: true }, { id: "email", label: "Email", type: "email", required: false }, { id: "message", label: "Message", type: "textarea", required: false }],
};

/** Validates public answers against the form's own fields. Returns an error message or the cleaned answers. */
export function checkAnswers(fields: FormField[], raw: Record<string, unknown>): { ok: true; answers: Record<string, string> } | { ok: false; error: string } {
  const answers: Record<string, string> = {};
  for (const f of fields) {
    const v = String(raw[f.id] ?? "").trim().slice(0, f.type === "textarea" ? 4000 : 300);
    if (f.required && !v) return { ok: false, error: `${f.label} is required.` };
    if (v && f.type === "email" && !z.string().email().safeParse(v).success) return { ok: false, error: `${f.label} must be a valid email.` };
    if (v && f.type === "number" && Number.isNaN(Number(v))) return { ok: false, error: `${f.label} must be a number.` };
    if (v && f.type === "select" && f.options && !f.options.includes(v)) return { ok: false, error: `Choose a valid option for ${f.label}.` };
    if (v) answers[f.id] = v;
  }
  return { ok: true, answers };
}
