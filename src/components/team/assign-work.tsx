import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { assignWork } from "@/lib/client-projects.functions";
import { ASSIGNMENT_PRESETS } from "@/lib/assignment-presets";

const lbl = "text-[10px] uppercase tracking-[0.16em] text-muted-foreground";
const field = "w-full border border-border bg-background px-2 py-2 text-sm";

type Member = { id: string; name: string; client: string; role: string };

export function AssignWork({ team }: { team: Member[] }) {
  const qc = useQueryClient();
  const assign = useServerFn(assignWork);
  const [memberId, setMemberId] = useState("");
  const [presetId, setPresetId] = useState(ASSIGNMENT_PRESETS[0]!.id);
  const [custom, setCustom] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [busy, setBusy] = useState(false);
  const preset = ASSIGNMENT_PRESETS.find((p) => p.id === presetId)!;

  const submit = async () => {
    if (!memberId) { toast.error("Choose a team member first."); return; }
    setBusy(true);
    try {
      await assign({ data: { member_id: memberId, preset_id: presetId, custom, due_date: due || null, priority } });
      toast.success("Assignment sent");
      setCustom(""); setDue("");
      void qc.invalidateQueries({ queryKey: ["team-overview"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not assign");
    } finally { setBusy(false); }
  };

  return (
    <section className="min-w-0 border border-border">
      <header className="border-b border-border bg-muted/40 px-3 py-2"><span className={lbl}>Assign work</span></header>
      <div className="grid gap-4 p-3 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block"><span className={lbl}>1 · Team member & client</span>
            <select className={field} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">Choose…</option>
              {team.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.client}</option>)}
            </select>
          </label>
          <label className="block"><span className={lbl}>2 · Assignment</span>
            <select className={field} value={presetId} onChange={(e) => setPresetId(e.target.value)}>
              {ASSIGNMENT_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </label>
          <label className="block"><span className={lbl}>3 · Extra instructions (optional)</span>
            <textarea className={field} rows={4} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Anything specific for this client…" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className={lbl}>Due date</span><input type="date" className={field} value={due} onChange={(e) => setDue(e.target.value)} /></label>
            <label className="block"><span className={lbl}>Priority</span>
              <select className={field} value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
                {["low", "medium", "high", "urgent"].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
          </div>
          <button disabled={busy} onClick={() => void submit()} className="w-full border border-foreground bg-foreground px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-background disabled:opacity-50">{busy ? "Sending…" : "Assign"}</button>
        </div>
        <div className="border border-border bg-muted/20 p-3">
          <p className={lbl}>Standard instructions they will see</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{preset.instructions.map((s) => <li key={s}>{s}</li>)}</ol>
          {custom.trim() && <><p className={`${lbl} mt-3`}>Your extra instructions</p><p className="mt-1 whitespace-pre-wrap text-sm">{custom}</p></>}
        </div>
      </div>
      {team.length === 0 && <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">Add team members from a client's Project management → Team tab first.</p>}
    </section>
  );
}
