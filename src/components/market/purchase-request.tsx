import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitPurchaseRequest } from "@/lib/market-orders.functions";
import { money } from "@/lib/market-embed";

export interface RequestTarget {
  id: string;
  title: string;
  kind: string;
  price: number;
  currency: string;
}

export function PurchaseRequestDialog({
  handle,
  target,
  onClose,
}: {
  handle: string;
  target: RequestTarget;
  onClose: () => void;
}) {
  const submit = useServerFn(submitPurchaseRequest);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    buyer_name: "",
    email: "",
    phone: "",
    company: "",
    quantity: 1,
    budget: "",
    message: "",
  });

  const isProduct = target.kind === "product";
  const set = (k: keyof typeof form, v: string | number) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await submit({
        data: {
          service_id: target.id,
          handle,
          buyer_name: form.buyer_name,
          email: form.email,
          phone: form.phone,
          company: form.company,
          quantity: form.quantity,
          ...(form.budget.trim() !== "" && Number.isFinite(Number(form.budget))
            ? { budget: Number(form.budget) }
            : {}),
          message: form.message,
        },
      });
      if (res.ok) setDone(true);
      else setError(res.error ?? "Could not send your request.");
    } catch (err) {
      setError((err as Error).message || "Could not send your request.");
    } finally {
      setSending(false);
    }
  }

  const field =
    "w-full border bg-transparent px-3 py-2 text-sm outline-none placeholder:opacity-40";
  const label = "text-[10px] uppercase tracking-[0.16em] opacity-60";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 celestial"
      role="dialog"
      aria-modal="true"
      aria-label={`Request ${target.title}`}
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-[460px] max-h-[88vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: "var(--cel-muted)" }}>
              {isProduct ? "Purchase request" : "Service request"}
            </p>
            <h2 className="mt-1 text-base font-semibold">{target.title}</h2>
            <p className="mt-1 font-mono text-xs tabular" style={{ color: "var(--halo-a)" }}>
              {target.price > 0 ? money(target.price, target.currency) : "Price on request"}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-xs uppercase tracking-[0.16em] opacity-60">
            Close
          </button>
        </div>

        {done ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm">Request sent. The seller and our automated pipeline have it now.</p>
            <button
              type="button"
              onClick={onClose}
              className="border px-4 py-2 text-[11px] uppercase tracking-[0.16em]"
              style={{ borderColor: "var(--cel-line)" }}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-3">
            {error ? (
              <p className="border px-3 py-2 text-xs" style={{ borderColor: "var(--tier2, #b45309)" }}>
                {error}
              </p>
            ) : null}
            <div>
              <span className={label}>Your name</span>
              <input
                required
                minLength={2}
                maxLength={120}
                className={field}
                style={{ borderColor: "var(--cel-line)" }}
                value={form.buyer_name}
                onChange={(e) => set("buyer_name", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className={label}>Email</span>
                <input
                  required
                  type="email"
                  maxLength={200}
                  className={field}
                  style={{ borderColor: "var(--cel-line)" }}
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                />
              </div>
              <div>
                <span className={label}>Phone (optional)</span>
                <input
                  maxLength={60}
                  className={field}
                  style={{ borderColor: "var(--cel-line)" }}
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <span className={label}>Company (optional)</span>
                <input
                  maxLength={160}
                  className={field}
                  style={{ borderColor: "var(--cel-line)" }}
                  value={form.company}
                  onChange={(e) => set("company", e.target.value)}
                />
              </div>
              <div>
                <span className={label}>{isProduct ? "Quantity" : "Units / sessions"}</span>
                <input
                  type="number"
                  min={1}
                  max={999}
                  className={field}
                  style={{ borderColor: "var(--cel-line)" }}
                  value={form.quantity}
                  onChange={(e) => set("quantity", Number(e.target.value) || 1)}
                />
              </div>
            </div>
            <div>
              <span className={label}>
                Your budget ({target.currency}) — optional
              </span>
              <input
                type="number"
                min={0}
                step="any"
                max={100000000}
                placeholder={target.price > 0 ? String(target.price * form.quantity) : "e.g. 500"}
                className={field}
                style={{ borderColor: "var(--cel-line)" }}
                value={form.budget}
                onChange={(e) => set("budget", e.target.value)}
              />
              <p className="mt-1 text-[10px] opacity-50">
                {target.price > 0
                  ? "Leave blank to use the estimated total below."
                  : "Tell the seller what you're willing to spend."}
              </p>
            </div>
            <div>
              <span className={label}>{isProduct ? "Delivery details / notes" : "What do you need?"}</span>
              <textarea
                rows={4}
                maxLength={1500}
                className={field}
                style={{ borderColor: "var(--cel-line)" }}
                value={form.message}
                onChange={(e) => set("message", e.target.value)}
              />
            </div>
            {target.price > 0 ? (
              <p className="font-mono text-xs tabular" style={{ color: "var(--cel-muted)" }}>
                Estimated total {money(target.price * form.quantity, target.currency)}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={sending}
              className="w-full border px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] disabled:opacity-50"
              style={{ borderColor: "var(--halo-a)" }}
            >
              {sending ? "Sending…" : isProduct ? "Send purchase request" : "Send service request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
