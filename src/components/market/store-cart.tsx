import { createContext, useContext, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { submitStoreCart } from '@/lib/store-cart.functions';
import { money } from '@/lib/market-embed';

interface Product { id: string; title: string; price: number; currency: string; stock: number | null }
interface Line extends Product { quantity: number }
const Context = createContext<{ carts: Record<string, Line[]>; setCarts: React.Dispatch<React.SetStateAction<Record<string, Line[]>>> } | null>(null);
export function StoreCartProvider({ children }: { children: ReactNode }) {
  const [carts, setCarts] = useState<Record<string, Line[]>>({});
  return <Context.Provider value={{ carts, setCarts }}>{children}</Context.Provider>;
}
export function AddToStoreCart({ handle, product, disabled = false }: { handle: string; product: Product; disabled?: boolean }) {
  const cart = useContext(Context);
  if (!cart) throw new Error('Store cart is unavailable');
  const lines = cart.carts[handle] ?? [];
  const quantity = lines.find(line => line.id === product.id)?.quantity ?? 0;
  return <Button variant="luxury" disabled={disabled || quantity >= (product.stock ?? 999)} className="mt-3 min-h-11 w-full" onClick={() => cart.setCarts(current => {
    const existing = current[handle] ?? [];
    return { ...current, [handle]: quantity ? existing.map(line => line.id === product.id ? { ...line, quantity: Math.min(line.quantity + 1, product.stock ?? 999) } : line) : [...existing, { ...product, quantity: 1 }] };
  })}>Add to cart{quantity > 0 ? ` (${quantity})` : ''}</Button>;
}
export function StoreCart({ handle }: { handle: string }) {
  const cart = useContext(Context);
  if (!cart) throw new Error('Store cart is unavailable');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ buyer_name: '', email: '', phone: '', message: '' });
  const submit = useServerFn(submitStoreCart);
  const mutation = useMutation({ mutationFn: submit, onSuccess: result => { if (result.ok) cart.setCarts(current => ({ ...current, [handle]: [] })); } });
  const lines = cart.carts[handle] ?? [];
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const totals = lines.reduce<Record<string, number>>((out, line) => ({ ...out, [line.currency]: (out[line.currency] ?? 0) + line.price * line.quantity }), {});
  const update = (id: string, quantity: number) => cart.setCarts(current => ({ ...current, [handle]: (current[handle] ?? []).map(line => line.id === id ? { ...line, quantity: Math.min(quantity, line.stock ?? 999) } : line).filter(line => line.quantity > 0) }));
  return <Dialog.Root open={open} onOpenChange={value => { setOpen(value); if (!value) { mutation.reset(); setForm({ buyer_name: '', email: '', phone: '', message: '' }); } }}>
    <Dialog.Trigger asChild><Button variant="luxury" className="fixed bottom-4 right-4 z-40">View cart · {count} items</Button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="luxury-overlay fixed inset-0 z-[70]" />
      <Dialog.Content className="luxury-order fixed right-0 top-0 z-[71] h-dvh w-full max-w-lg overflow-y-auto border-l border-luxe-line bg-luxe-surface p-6 text-luxe-ink">
        <Dialog.Title className="font-luxe-display text-3xl">Your cart</Dialog.Title>
        <Dialog.Description className="mt-2 text-sm text-luxe-muted">Products from @{handle}. The seller confirms availability and payment.</Dialog.Description>
        <Dialog.Close asChild><Button variant="ghost" className="mt-3">Close cart</Button></Dialog.Close>
        {mutation.data?.ok ? <div role="status" className="my-5 break-all"><h3>Order sent to the seller</h3><p>Request number: {mutation.data.request_id}</p><p>Save this number, especially if you did not provide contact details.</p></div> : null}
        {!lines.length ? <p className="mt-6">Your cart is empty.</p> : <>
          <ul className="my-6 space-y-5">{lines.map(line => <li key={line.id} className="border-b border-luxe-line pb-4"><h3>{line.title}</h3><p>{money(line.price * line.quantity, line.currency)}</p><div className="mt-2 flex items-center gap-3"><Button variant="outline" aria-label={`Remove one ${line.title}`} onClick={() => update(line.id, line.quantity - 1)}>−</Button><span>{line.quantity}</span><Button variant="outline" aria-label={`Add one ${line.title}`} disabled={line.quantity >= (line.stock ?? 999)} onClick={() => update(line.id, line.quantity + 1)}>+</Button><Button variant="ghost" aria-label={`Remove ${line.title}`} onClick={() => update(line.id, 0)}>Remove</Button></div></li>)}</ul>
          <div className="mb-5">{Object.entries(totals).map(([currency, total]) => <p key={currency}>Order total: {money(total, currency)}</p>)}</div>
          <form className="space-y-4" onSubmit={event => { event.preventDefault(); mutation.mutate({ data: { handle, ...form, items: lines.map(line => ({ id: line.id, quantity: line.quantity })) } }); }}>
            {([['buyer_name', 'Your name'], ['email', 'Email'], ['phone', 'Phone'], ['message', 'Delivery details / notes']] as const).map(([key, label]) => <label key={key} className="block text-sm">{label} (optional)<input className="luxury-field mt-2 w-full" type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} maxLength={key === 'message' ? 1500 : key === 'buyer_name' ? 120 : key === 'phone' ? 60 : 200} value={form[key]} onChange={event => setForm(current => ({ ...current, [key]: event.target.value }))} /></label>)}
            <p className="text-xs text-luxe-muted">Contact details are optional. Include them if you want the seller to contact you.</p>
            {mutation.error || (mutation.data && !mutation.data.ok) ? <p role="alert">{mutation.data?.error ?? 'Could not send your order. Please try again.'}</p> : null}
            <Button variant="luxury" type="submit" disabled={mutation.isPending} className="w-full">{mutation.isPending ? 'Sending order…' : 'Place order'}</Button>
          </form>
        </>}
      </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}