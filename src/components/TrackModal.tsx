import { useState, type FormEvent } from "react";
import { Check, Loader2, Search, XCircle } from "lucide-react";
import { Button, Field, Input, Modal } from "./ui";
import { ApiError, cancelOrder, lookupOrder } from "@/lib/api";
import { fmtDate, inr } from "@/lib/format";
import { cn } from "@/utils/cn";
import type { OrderStatus, OrderSummary } from "@/lib/types";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "placed", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

export function TrackModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [orderNumber, setOrderNumber] = useState("");
  const [mobile, setMobile] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<OrderSummary | null>(null);

  const find = async (e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setErr("");
    try {
      setOrder(await lookupOrder(orderNumber, mobile));
    } catch (e2) {
      setOrder(null);
      setErr(e2 instanceof ApiError ? e2.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!order || !confirm("Cancel this order? This can't be undone.")) return;
    setBusy(true);
    try {
      await cancelOrder(order.orderNumber, mobile);
      await find();
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Couldn't cancel.");
      setBusy(false);
    }
  };

  const idx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
  const canCancel = order && (order.status === "placed" || order.status === "confirmed");

  return (
    <Modal open={open} onClose={onClose} title="Track your order">
      <div className="p-6 sm:p-8">
        <form onSubmit={find} className="space-y-4">
          <Field label="Order number"><Input required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="e.g. DG1A2B3C" /></Field>
          <Field label="Mobile number"><Input required inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} placeholder="Mobile used while ordering" /></Field>
          <Button className="w-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" size={16} /> : <><Search size={16} /> Find order</>}
          </Button>
        </form>

        {err && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}

        {order && (
          <div className="pop mt-8 rounded-3xl bg-sand/70 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs tracking-widest text-gold uppercase">Order</p>
                <p className="font-display text-2xl font-semibold text-forest">{order.orderNumber}</p>
                <p className="text-xs text-muted">{fmtDate(order.createdAt)}</p>
              </div>
              <p className="font-display text-2xl font-semibold text-forest">{inr(order.total)}</p>
            </div>

            {order.status === "cancelled" ? (
              <p className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                <XCircle size={18} /> This order was cancelled. Any online payment is refunded to the original method.
              </p>
            ) : (
              <ol className="mt-7 grid grid-cols-4 gap-1">
                {STEPS.map((s, i) => (
                  <li key={s.key} className="relative text-center">
                    {i > 0 && <span className={cn("absolute top-4 right-1/2 h-0.5 w-full", i <= idx ? "bg-forest" : "bg-forest/15")} />}
                    <span className={cn("relative mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold", i <= idx ? "bg-forest text-saffron" : "bg-ivory text-forest/40")}>
                      {i <= idx ? <Check size={14} strokeWidth={3} /> : i + 1}
                    </span>
                    <p className={cn("mt-2 text-[11px] font-semibold", i <= idx ? "text-forest" : "text-forest/40")}>{s.label}</p>
                  </li>
                ))}
              </ol>
            )}

            <ul className="mt-6 space-y-1 border-t border-forest/10 pt-4 text-sm">
              {order.items.map((i) => (
                <li key={i.slug + i.variant} className="flex justify-between"><span>{i.name} · {i.variant} × {i.qty}</span><span className="font-semibold">{inr(i.price * i.qty)}</span></li>
              ))}
              <li className="flex justify-between pt-2 text-muted"><span>Paid / to pay now</span><span>{inr(order.payNow)}</span></li>
              <li className="flex justify-between text-muted"><span>On delivery</span><span>{inr(order.payOnDelivery)}</span></li>
            </ul>

            {canCancel && (
              <Button variant="ghost" size="sm" className="mt-5 border-red-300 text-red-700 hover:bg-red-50" onClick={cancel} disabled={busy}>
                Cancel order
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
