import { useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, CheckCircle2, Loader2, MessageCircleQuestion, PenLine, Phone, Plus, ShieldAlert, Star } from "lucide-react";
import { Button, Eyebrow, Field, Input, Select, SectionTitle, Textarea } from "./ui";
import { Reveal } from "./Reveal";
import { ApiError, getReviews, postReview, requestCallback } from "@/lib/api";
import { FAQ } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { cn } from "@/utils/cn";
import type { Product, Review } from "@/lib/types";

/* ───────── Reviews ───────── */
function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-saffron text-saffron" : "text-forest/20"} />
      ))}
    </span>
  );
}

export function Reviews({ products }: { products: Product[] }) {
  const [data, setData] = useState<{ reviews: Review[]; count: number; average: number } | null>(null);
  const [writing, setWriting] = useState(false);

  const load = () => getReviews().then(setData);
  useEffect(() => {
    load();
  }, []);

  return (
    <section id="reviews" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <Eyebrow>Chapter VII · The Counsel</Eyebrow>
            <SectionTitle>
              Real <span className="italic text-gold">reviews</span> only
            </SectionTitle>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
              We do not show star ratings or testimonials until real customers share them. Only verified buyers can
              post.
            </p>
            {data && data.count > 0 && (
              <div className="mt-8 flex items-center gap-4">
                <p className="font-display text-6xl font-semibold text-forest">{data.average.toFixed(1)}</p>
                <div>
                  <Stars value={data.average} size={20} />
                  <p className="mt-1 text-sm text-muted">{data.count} verified reviews</p>
                </div>
              </div>
            )}
            <Button variant="ghost" className="mt-8" onClick={() => setWriting((v) => !v)}>
              <PenLine size={16} /> {writing ? "Close form" : "Write a review"}
            </Button>
          </Reveal>

          <Reveal delay={100}>
            {writing && <ReviewForm products={products} onDone={() => { setWriting(false); load(); }} />}
            {!writing && data && data.count > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {data.reviews.map((r, i) => (
                  <li key={r._id ?? i} className="rounded-3xl border border-forest/10 bg-white/70 p-6">
                    <Stars value={r.rating} />
                    <p className="mt-4 leading-relaxed text-ink/80">&ldquo;{r.comment}&rdquo;</p>
                    <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-forest">
                      {r.name}
                      <span className="flex items-center gap-1 rounded-full bg-forest/10 px-2 py-0.5 text-[10px] tracking-wider uppercase">
                        <BadgeCheck size={12} /> Verified buyer
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted">{fmtDate(r.createdAt)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              !writing && (
                <div className="grid h-full min-h-[260px] place-items-center rounded-[2rem] border-2 border-dashed border-forest/20 p-10 text-center">
                  <div>
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sand text-gold">
                      <Star size={26} />
                    </span>
                    <h3 className="mt-5 font-display text-2xl font-semibold text-forest">No reviews yet</h3>
                    <p className="mx-auto mt-2 max-w-sm text-muted">
                      After delivery, buyers can review the product with their order number. Be the first to share.
                    </p>
                  </div>
                </div>
              )
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ products, onDone }: { products: Product[]; onDone: () => void }) {
  const [f, setF] = useState({ orderNumber: "", mobile: "", productSlug: products[0]?.slug ?? "", name: "", comment: "" });
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await postReview({ ...f, rating });
      setOk(true);
      setTimeout(onDone, 1800);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  if (ok)
    return (
      <div className="pop rounded-[2rem] bg-forest p-10 text-center text-ivory">
        <CheckCircle2 className="mx-auto text-saffron" size={44} />
        <p className="mt-4 font-display text-2xl">Thank you for sharing.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="pop space-y-4 rounded-[2rem] border border-forest/10 bg-white/80 p-6 sm:p-8">
      <p className="text-sm text-muted">Verify your purchase with your order number and the mobile used while ordering.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Order number"><Input required value={f.orderNumber} onChange={set("orderNumber")} placeholder="DGXXXXXX" /></Field>
        <Field label="Mobile number"><Input required inputMode="numeric" maxLength={10} value={f.mobile} onChange={set("mobile")} placeholder="10-digit mobile" /></Field>
        <Field label="Product">
          <Select value={f.productSlug} onChange={set("productSlug")}>
            {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </Select>
        </Field>
        <Field label="Display name"><Input value={f.name} onChange={set("name")} placeholder="First name" /></Field>
      </div>
      <div>
        <span className="mb-1.5 block text-xs font-semibold tracking-wide text-forest/80 uppercase">Rating</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button type="button" key={i} onClick={() => setRating(i)} aria-label={`${i} stars`}>
              <Star size={30} className={cn("transition", i <= rating ? "fill-saffron text-saffron" : "text-forest/20")} />
            </button>
          ))}
        </div>
      </div>
      <Field label="Your experience"><Textarea required rows={4} value={f.comment} onChange={set("comment")} placeholder="Tell others how it went…" /></Field>
      {err && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
      <Button disabled={busy}>{busy ? <Loader2 className="animate-spin" size={16} /> : "Submit review"}</Button>
    </form>
  );
}

/* ───────── FAQ ───────── */
export function Faq() {
  const [group, setGroup] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const g = FAQ[group];

  return (
    <section id="faq" className="bg-sand/60 py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Reveal className="text-center">
          <Eyebrow className="justify-center">Before you order</Eyebrow>
          <SectionTitle>
            Questions, <span className="italic text-gold">answered</span>
          </SectionTitle>
        </Reveal>

        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {FAQ.map((x, i) => (
            <button
              key={x.title}
              onClick={() => {
                setGroup(i);
                setOpenIdx(0);
              }}
              className={cn(
                "rounded-full px-5 py-2.5 text-sm font-semibold transition",
                i === group ? "bg-forest text-ivory shadow-lg" : "bg-ivory text-forest/70 hover:text-forest"
              )}
            >
              {x.title}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          {g.items.map((it, i) => {
            const open = openIdx === i;
            return (
              <div key={it.q} className={cn("overflow-hidden rounded-2xl bg-ivory transition", open && "shadow-lg shadow-forest/5")}>
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-lg font-medium text-forest">{it.q}</span>
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand text-forest transition-transform duration-300", open && "rotate-45 bg-saffron")}>
                    <Plus size={16} />
                  </span>
                </button>
                <div className={cn("grid transition-all duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="px-6 pb-6 leading-relaxed text-ink/70">{it.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────── Talk to us ───────── */
export function Talk({ products }: { products: Product[] }) {
  const [f, setF] = useState({ name: "", mobile: "", preferredTime: "Morning (9–12)", interest: "Not sure yet", message: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<null | { offline: boolean }>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      setDone(await requestCallback(f));
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="talk" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative grid overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-forest via-forest-2 to-forest-3 text-ivory lg:grid-cols-[1fr_1.1fr]">
          <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-saffron/20 blur-3xl" />
          <Reveal className="relative p-8 sm:p-12 lg:p-14">
            <Eyebrow light>Talk to us</Eyebrow>
            <h2 className="font-display text-4xl leading-tight font-medium sm:text-5xl">
              Not sure which one <span className="italic text-saffron">to choose?</span>
            </h2>
            <p className="mt-5 text-ivory/75">
              Three easy ways to reach the DG Herbal team before you buy. Leave your number and we will call you.
            </p>
            <ul className="mt-8 space-y-4 text-sm">
              <li className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-ivory/10"><Phone size={18} className="text-saffron" /></span> Request a callback</li>
              <li className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-ivory/10"><MessageCircleQuestion size={18} className="text-saffron" /></span> Answer two quick questions</li>
              <li className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-ivory/10"><ShieldAlert size={18} className="text-saffron" /></span> No diagnosis, no promises — just guidance</li>
            </ul>
            <p className="mt-8 text-xs leading-relaxed text-ivory/55">
              We cannot diagnose a condition or promise a result. For health questions, please speak to a qualified professional.
            </p>
          </Reveal>

          <Reveal delay={100} className="relative bg-ivory p-8 text-ink sm:p-12">
            {done ? (
              <div className="pop grid min-h-[320px] place-items-center text-center">
                <div>
                  <CheckCircle2 size={52} className="mx-auto text-forest-3" />
                  <h3 className="mt-4 font-display text-3xl font-semibold text-forest">We&rsquo;ll call you soon</h3>
                  <p className="mt-2 text-muted">
                    Thanks, {f.name.split(" ")[0]}. Our team will call you at {f.mobile} ({f.preferredTime.toLowerCase()}).
                  </p>
                  {done.offline && (
                    <p className="mx-auto mt-4 max-w-sm rounded-xl bg-saffron/20 px-4 py-2 text-xs text-forest">
                      Server is offline, so your request is saved on this device for now.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <h3 className="font-display text-2xl font-semibold text-forest">Request a callback</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your name"><Input required value={f.name} onChange={set("name")} placeholder="Full name" /></Field>
                  <Field label="Mobile"><Input required inputMode="numeric" maxLength={10} value={f.mobile} onChange={set("mobile")} placeholder="10-digit mobile" /></Field>
                  <Field label="Best time to call">
                    <Select value={f.preferredTime} onChange={set("preferredTime")}>
                      {["Morning (9–12)", "Afternoon (12–4)", "Evening (4–8)", "Anytime"].map((t) => <option key={t}>{t}</option>)}
                    </Select>
                  </Field>
                  <Field label="Interested in">
                    <Select value={f.interest} onChange={set("interest")}>
                      <option>Not sure yet</option>
                      {products.map((p) => <option key={p.slug}>{p.name}</option>)}
                    </Select>
                  </Field>
                </div>
                <Field label="Message (optional)"><Textarea rows={3} value={f.message} onChange={set("message")} placeholder="Anything you'd like us to know" /></Field>
                {err && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
                <Button size="lg" className="w-full" disabled={busy}>
                  {busy ? <Loader2 className="animate-spin" size={18} /> : <>Call me back <Phone size={16} /></>}
                </Button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── Footer ───────── */
export function Footer({ onTrack }: { onTrack: () => void }) {
  return (
    <footer className="bg-ink py-14 text-ivory/70">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <p className="font-display text-3xl font-semibold text-ivory">DG Herbal</p>
            <p className="mt-1 text-xs tracking-[0.25em] text-saffron uppercase">The Royal Apothecary</p>
            <p className="mt-5 text-sm leading-relaxed">Rooted in Tradition. Crafted with Care.</p>
          </div>
          <nav className="grid grid-cols-2 gap-x-14 gap-y-3 text-sm">
            <a href="#treasures" className="hover:text-saffron">Treasures</a>
            <a href="#power-up" className="hover:text-saffron">Power Up</a>
            <a href="#reviews" className="hover:text-saffron">Reviews</a>
            <a href="#faq" className="hover:text-saffron">FAQ</a>
            <a href="#talk" className="hover:text-saffron">Talk to us</a>
            <button onClick={onTrack} className="text-left hover:text-saffron">Track order</button>
          </nav>
        </div>
        <div className="mt-12 space-y-2 border-t border-ivory/10 pt-8 text-xs leading-relaxed text-ivory/50">
          <p>Marketed by Gaur Ayurvedic Store, Ground Floor, Bara Pind Road, Goraya, Jalandhar, Punjab 144409. Manufactured by Unique Healthcare, SW Road, Amritsar 143006.</p>
          <p>For men 18+ years only, under medical supervision. These statements have not been evaluated as a substitute for medical advice; consult a qualified doctor before use.</p>
          <p>© {new Date().getFullYear()} DG Herbal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
