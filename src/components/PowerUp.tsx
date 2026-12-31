import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import img from "@/assets/powerup.jpg";
import { Button, Eyebrow, SectionTitle } from "./ui";
import { Reveal } from "./Reveal";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/types";

export function PowerUp({ product, onBuy }: { product: Product; onBuy: (slug: string, variant: string) => void }) {
  const [showAll, setShowAll] = useState(false);
  const variant = product.variants[0];

  const rows = useMemo(() => {
    const parsed = product.ingredients.map((i) => ({ ...i, n: parseFloat(i.qty) || 0 }));
    const max = Math.max(...parsed.map((p) => p.n), 1);
    return parsed.map((p) => ({ ...p, pct: (p.n / max) * 100 }));
  }, [product.ingredients]);

  const visible = showAll ? rows : rows.slice(-8).reverse();

  return (
    <section id="power-up" className="relative overflow-hidden bg-sand/60 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="absolute -inset-3 rotate-2 rounded-[2.5rem] bg-maroon/90" />
            <img
              src={img}
              alt="Power Up herbal tablets bottle"
              className="relative aspect-[5/4] w-full rounded-[2rem] object-cover shadow-2xl"
              loading="lazy"
            />
            <span className="absolute top-5 left-5 rounded-full bg-saffron px-4 py-1.5 text-xs font-bold tracking-widest text-forest uppercase shadow-lg">
              New
            </span>
          </Reveal>

          <Reveal delay={120}>
            <Eyebrow>Chapter V · The Second Vessel</Eyebrow>
            <SectionTitle>
              Power <span className="italic text-maroon">Up</span>
            </SectionTitle>
            <p className="mt-4 font-display text-2xl text-gold italic">&lsquo;{product.tagline}&rsquo;</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 text-forest">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-forest text-saffron">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span className="font-medium">{h}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <div>
                <p className="font-display text-5xl font-semibold text-forest tabular-nums">{inr(variant.price)}</p>
                <p className="mt-1 text-xs text-muted">{variant.label} · Inclusive of all taxes</p>
              </div>
              <Button size="lg" onClick={() => onBuy(product.slug, variant.label)}>
                Buy now <ArrowRight size={18} />
              </Button>
            </div>

            <dl className="mt-10 space-y-3 border-t border-forest/15 pt-6 text-sm leading-relaxed text-ink/75">
              <div><dt className="inline font-semibold text-forest">Usage: </dt><dd className="inline">{product.usage}</dd></div>
              <div><dt className="inline font-semibold text-maroon">Caution: </dt><dd className="inline">{product.caution}</dd></div>
              <div><dt className="inline font-semibold text-forest">Storage: </dt><dd className="inline">{product.storage}</dd></div>
            </dl>
          </Reveal>
        </div>

        {/* ingredients */}
        {rows.length > 0 && (
          <Reveal className="mt-20 rounded-[2rem] bg-ivory p-6 shadow-xl shadow-forest/5 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="font-display text-3xl font-semibold text-forest">Ingredients</h3>
              <p className="text-sm text-muted">Each 100g contains</p>
            </div>
            <ul className="mt-8 grid gap-x-12 gap-y-4 md:grid-cols-2">
              {visible.map((r) => (
                <li key={r.name}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-forest">{r.name}</span>
                    <b className="font-display text-base text-gold tabular-nums">{r.qty}</b>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full bg-gradient-to-r from-forest to-saffron" style={{ width: `${r.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setShowAll((v) => !v)}
              className="mx-auto mt-8 flex items-center gap-2 rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-ivory"
            >
              {showAll ? "Show top 8" : `Show all ${rows.length} ingredients`}
              <ChevronDown size={16} className={showAll ? "rotate-180 transition" : "transition"} />
            </button>
            <p className="mt-8 border-t border-forest/10 pt-6 text-xs leading-relaxed text-muted">
              Marketed by Gaur Ayurvedic Store, Ground Floor, Bara Pind Road, Goraya, Jalandhar, Punjab 144409.
              Manufactured by Unique Healthcare, SW Road, Amritsar 143006.
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
