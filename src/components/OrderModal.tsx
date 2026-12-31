import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CheckCircle2, Copy, Loader2, Lock, Minus, Plus, ShieldCheck, Wallet } from "lucide-react";
import { Button, Field, Input, Modal, Select, Textarea } from "./ui";
import { ApiError, placeOrder } from "@/lib/api";
import { STATES } from "@/lib/data";
import { inr } from "@/lib/format";
import { cn } from "@/utils/cn";
import type { Customer, OrderSummary, PaymentMode, Product } from "@/lib/types";

interface Sel {
  variant: string;
  qty: number;
}

const EMPTY: Customer = { name: "", mobile: "", email: "", address: "", city: "", state: "Punjab", pincode: "" };

export function OrderModal({
  open,
  onClose,
  products,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  products: Product[];
  initial: { slug: string; variant: string } | null;
}) {
  const [sel, setSel] = useState<Record<string, Sel>>({});
  const [cust, setCust] = useState<Customer>(EMPTY);
  const [mode, setMode] = useState<PaymentMode>("advance10");
  const [age, setAge] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ order: OrderSummary; offline: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  // reset whenever opened
  useEffect(() => {
    if (!open) return;
    const next: Record<string, Sel> = {};
    products.forEach((p) => {
      const isInitial = p.slug === (initial?.slug ?? products[0]?.slug);
      next[p.slug] = {
        variant: isInitial && initial?.variant ? initial.variant : p.variants[0].label,
        qty: isInitial ? 1 : 0,
      };
    });
    setSel(next);
    setDone(null);
    setErr("");
    setAge(false);
  }, [open, initial, products]);

  const lines = useMemo(
    () =>
      products
        .map((p) => {
          const s = sel[p.slug];
          const v = p.variants.find((x) => x.label === s?.variant) ?? p.variants[0];
          return { p, v, qty: s?.qty ?? 0 };
        })
        .filter((l) => l.qty > 0),
    [products, sel]
  );
  const total = lines.reduce((s, l) => s + l.v.price * l.qty, 0);
  const payNow = mode === "full" ? total : Math.ceil(total * 0.1);
  const payLater = total - payNow;

  const setQty = (slug: string, d: number) =>
    setSel((s) => ({ ...s, [slug]: { ...s[slug], qty: Math.min(10, Math.max(0, (s[slug]?.qty ?? 0) + d)) } }));
  const setVariant = (slug: string, variant: string) =>
    setSel((s) => ({ ...s, [slug]: { ...s[slug], variant, qty: Math.max(1, s[slug]?.qty ?? 0) } }));
  const c = (k: keyof Customer) => (e: { target: { value: string } }) => setCust((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!lines.length) return setErr("Please add at least one product.");
    if (!age) return setErr("Please confirm that you are 18+ years of age.");
    setBusy(true);
    setErr("");
    try {
      const r = await placeOrder({
        items: lines.map((l) => ({ slug: l.p.slug, variant: l.v.label, qty: l.qty })),
        customer: cust,
        paymentMode: mode,
        ageConfirmed: age,
      });
      setDone(r);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const copy = () => {
    if (!done) return;
    navigator.clipboard?.writeText(done.order.orderNumber).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={done ? "Order placed" : "Secure your order"} wide={!done}>
      {done ? (
        <div className="p-8 text-center sm:p-10">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-forest text-saffron">
            <CheckCircle2 size={40} />
          </span>
          <h4 className="mt-6 font-display text-3xl font-semibold text-forest">Thank you, {cust.name.split(" ")[0]}!</h4>
          <p className="mt-2 text-muted">Your order has been received. Save your order number to track it.</p>

          <button
            onClick={copy}
            className="mx-auto mt-6 flex items-center gap-3 rounded-2xl border-2 border-dashed border-gold/60 bg-saffron/10 px-6 py-3 font-display text-2xl font-semibold tracking-wider text-forest"
          >
            {done.order.orderNumber}
            <span className="flex items-center gap-1 font-sans text-xs font-semibold text-gold">
              <Copy size={14} /> {copied ? "Copied" : "Copy"}
            </span>
          </button>

          <dl className="mx-auto mt-8 max-w-sm space-y-3 text-left text-sm">
            {done.order.items.map((i) => (
              <div key={i.slug + i.variant} className="flex justify-between">
                <dt className="text-ink/80">{i.name} · {i.variant} × {i.qty}</dt>
                <dd className="font-semibold">{inr(i.price * i.qty)}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-forest/15 pt-3">
              <dt className="font-semibold text-forest">Pay now ({done.order.paymentMode === "full" ? "full" : "10% advance"})</dt>
              <dd className="font-bold text-forest">{inr(done.order.payNow)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/80">Pay on delivery</dt>
              <dd className="font-semibold">{inr(done.order.payOnDelivery)}</dd>
            </div>
          </dl>

          <p className="mx-auto mt-6 max-w-md text-xs leading-relaxed text-muted">
            Our team will confirm your order on WhatsApp / call and share the secure payment link. Delivered in a plain outer box.
          </p>
          {done.offline && (
            <p className="mx-auto mt-4 max-w-md rounded-xl bg-saffron/20 px-4 py-2 text-xs text-forest">
              Demo mode: the server wasn&rsquo;t reachable, so this order is saved on your device. Start the Node/MongoDB backend to store orders in the database.
            </p>
          )}
          <Button className="mt-8" onClick={onClose}>Continue browsing</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid lg:grid-cols-[1.25fr_1fr]">
          {/* left */}
          <div className="space-y-8 p-6 sm:p-8">
            <section>
              <h4 className="mb-3 font-display text-lg font-semibold text-forest">1 · Your selection</h4>
              <div className="space-y-3">
                {products.map((p) => {
                  const s = sel[p.slug];
                  if (!s) return null;
                  const active = s.qty > 0;
                  const v = p.variants.find((x) => x.label === s.variant) ?? p.variants[0];
                  return (
                    <div key={p.slug} className={cn("rounded-2xl border p-4 transition", active ? "border-forest bg-forest/[0.04]" : "border-forest/15")}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-lg font-semibold text-forest">{p.name}</p>
                          <p className="text-sm text-muted">{inr(v.price)} · {v.label}</p>
                        </div>
                        <div className="flex items-center gap-1 rounded-full bg-sand p-1">
                          <button type="button" aria-label="Decrease" onClick={() => setQty(p.slug, -1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-ivory"><Minus size={14} /></button>
                          <span className="w-6 text-center text-sm font-bold tabular-nums">{s.qty}</span>
                          <button type="button" aria-label="Increase" onClick={() => setQty(p.slug, 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-ivory"><Plus size={14} /></button>
                        </div>
                      </div>
                      {p.variants.length > 1 && (
                        <div className="mt-3 flex gap-2">
                          {p.variants.map((x) => (
                            <button
                              type="button"
                              key={x.label}
                              onClick={() => setVariant(p.slug, x.label)}
                              className={cn("rounded-full border px-4 py-1.5 text-xs font-semibold transition", x.label === s.variant ? "border-forest bg-forest text-ivory" : "border-forest/20 text-forest hover:border-forest")}
                            >
                              {x.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h4 className="mb-3 font-display text-lg font-semibold text-forest">2 · Delivery details</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name"><Input required autoComplete="name" value={cust.name} onChange={c("name")} /></Field>
                <Field label="Mobile"><Input required autoComplete="tel" inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" value={cust.mobile} onChange={(e) => setCust((p) => ({ ...p, mobile: e.target.value.replace(/\D/g, "") }))} /></Field>
                <div className="sm:col-span-2"><Field label="Email (optional)"><Input type="email" autoComplete="email" value={cust.email} onChange={c("email")} /></Field></div>
                <div className="sm:col-span-2"><Field label="Address"><Textarea required rows={2} autoComplete="street-address" value={cust.address} onChange={c("address")} placeholder="House no, street, area" /></Field></div>
                <Field label="City"><Input required value={cust.city} onChange={c("city")} /></Field>
                <Field label="Pincode"><Input required inputMode="numeric" maxLength={6} pattern="[1-9][0-9]{5}" title="6-digit pincode" value={cust.pincode} onChange={(e) => setCust((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, "") }))} /></Field>
                <div className="sm:col-span-2">
                  <Field label="State"><Select value={cust.state} onChange={c("state")}>{STATES.map((s) => <option key={s}>{s}</option>)}</Select></Field>
                </div>
              </div>
            </section>
          </div>

          {/* right: summary */}
          <aside className="space-y-6 bg-sand/60 p-6 sm:p-8">
            <section>
              <h4 className="mb-3 font-display text-lg font-semibold text-forest">3 · Payment</h4>
              <div className="space-y-2">
                {([
                  ["advance10", "Pay 10% now", "Rest in cash / UPI on delivery"],
                  ["full", "Pay in full online", "Nothing to pay on delivery"],
                ] as const).map(([val, title, sub]) => (
                  <label key={val} className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border bg-ivory p-4 transition", mode === val ? "border-forest ring-4 ring-forest/10" : "border-forest/15")}>
                    <input type="radio" name="pay" className="mt-1 accent-[#0e3b2e]" checked={mode === val} onChange={() => setMode(val)} />
                    <span>
                      <span className="block text-sm font-semibold text-forest">{title}</span>
                      <span className="block text-xs text-muted">{sub}</span>
                    </span>
                  </label>
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-ivory p-5 text-sm">
              <h4 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-forest"><Wallet size={18} /> Summary</h4>
              {lines.length === 0 && <p className="text-muted">No items selected.</p>}
              <ul className="space-y-2">
                {lines.map((l) => (
                  <li key={l.p.slug} className="flex justify-between gap-3">
                    <span className="text-ink/80">{l.p.name} · {l.v.label} × {l.qty}</span>
                    <span className="font-semibold tabular-nums">{inr(l.v.price * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-2 border-t border-forest/10 pt-4">
                <div className="flex justify-between text-muted"><span>Shipping</span><span>Free</span></div>
                <div className="flex justify-between font-semibold"><span>Total</span><span className="tabular-nums">{inr(total)}</span></div>
                <div className="flex justify-between rounded-xl bg-forest px-3 py-2.5 font-bold text-ivory"><span>Pay now</span><span className="tabular-nums text-saffron">{inr(payNow)}</span></div>
                <div className="flex justify-between text-muted"><span>On delivery</span><span className="tabular-nums">{inr(payLater)}</span></div>
              </div>
            </section>

            <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ink/75">
              <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0e3b2e]" />
              I am a man aged 18+ and will use this product under medical supervision.
            </label>

            {err && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}

            <Button size="lg" className="w-full" disabled={busy || !lines.length}>
              {busy ? <Loader2 className="animate-spin" size={18} /> : <><Lock size={16} /> Place order</>}
            </Button>
            <p className="flex items-center justify-center gap-2 text-[11px] text-muted"><ShieldCheck size={14} /> Plain outer box · No account needed</p>
          </aside>
        </form>
      )}
    </Modal>
  );
}
