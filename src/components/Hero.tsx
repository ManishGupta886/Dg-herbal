import { useState } from "react";
import { ArrowRight, BadgeCheck, FlaskConical, Leaf, ShieldCheck } from "lucide-react";
import jar from "@/assets/majun.jpg";
import { Button, Eyebrow } from "./ui";
import { inr } from "@/lib/format";
import { cn } from "@/utils/cn";
import type { Product } from "@/lib/types";

export function Hero({ product, onBuy }: { product: Product; onBuy: (slug: string, variant: string) => void }) {
  const [vi, setVi] = useState(0);
  const variant = product.variants[vi] ?? product.variants[0];

  return (
    <section id="top" className="relative overflow-hidden pt-[68px]">
      {/* backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -right-40 h-[620px] w-[620px] rounded-full bg-saffron/25 blur-3xl" />
        <div className="absolute top-60 -left-40 h-[520px] w-[520px] rounded-full bg-forest-3/15 blur-3xl" />
        <div className="grain absolute inset-0 opacity-70" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pt-16 lg:pb-28">
        <div className="reveal in" style={{ animation: "pop .8s both" }}>
          <Eyebrow>Chapter I · The Elixir</Eyebrow>
          <h1 className="font-display text-[3.4rem] leading-[0.95] font-medium tracking-tight text-forest sm:text-7xl lg:text-[6.4rem]">
            Maharaja
            <br />
            <span className="relative inline-block italic text-gold">
              Majun
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" aria-hidden>
                <path d="M2 8c60-8 140-8 296-2" stroke="#e3a532" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-8 max-w-lg text-lg leading-relaxed text-muted">
            Rooted in Tradition. Crafted with Care. An Ayurvedic herbal paste with{" "}
            <b className="text-forest">30+ herbs</b> and <b className="text-forest">6+ bhasmas</b>, as printed on the
            label.
          </p>

          {/* price picker */}
          <div className="mt-9 flex flex-wrap items-end gap-6">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-widest text-forest/60 uppercase">Choose size</p>
              <div className="inline-flex rounded-full bg-sand p-1" role="radiogroup" aria-label="Size">
                {product.variants.map((v, i) => (
                  <button
                    key={v.label}
                    role="radio"
                    aria-checked={i === vi}
                    onClick={() => setVi(i)}
                    className={cn(
                      "rounded-full px-6 py-2.5 text-sm font-semibold transition-all",
                      i === vi ? "bg-forest text-ivory shadow" : "text-forest/70 hover:text-forest"
                    )}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-display text-5xl font-semibold text-forest tabular-nums">{inr(variant.price)}</p>
              <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => onBuy(product.slug, variant.label)}>
              Buy now <ArrowRight size={18} />
            </Button>
            <a href="#treasures">
              <Button size="lg" variant="ghost">
                View details
              </Button>
            </a>
          </div>
          <p className="mt-5 max-w-md text-xs leading-relaxed text-muted">
            For men 18+ years only, under medical supervision. Pay just 10% online, rest on delivery.
          </p>

          <ul className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-3 text-sm font-medium text-forest/80 sm:grid-cols-4">
            {[
              [Leaf, "30+ herbs"],
              [FlaskConical, "6+ bhasmas"],
              [BadgeCheck, "Preservative free"],
              [ShieldCheck, "Discreet box"],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Leaf;
              return (
                <li key={text as string} className="flex items-center gap-2">
                  <I size={16} className="text-gold" /> {text as string}
                </li>
              );
            })}
          </ul>
        </div>

        {/* visual */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-br from-forest to-forest-3 opacity-95 [clip-path:ellipse(70%_72%_at_55%_50%)] sm:-inset-8" />
          <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] border-[10px] border-ivory shadow-2xl shadow-forest/30">
            <img src={jar} alt="Maharaja Majun herbal paste jar with saffron" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="floaty absolute top-[18%] -left-3 rounded-2xl bg-ivory/95 px-4 py-3 shadow-xl backdrop-blur sm:-left-10">
            <p className="text-[10px] font-semibold tracking-widest text-gold uppercase">Blend with</p>
            <p className="font-display text-lg font-semibold text-forest">Kesar & Swarna Bhasma</p>
          </div>
          <div
            className="floaty absolute -right-2 bottom-[14%] rounded-2xl bg-saffron px-5 py-4 shadow-xl sm:-right-8"
            style={{ animationDelay: "-3s" }}
          >
            <p className="font-display text-3xl leading-none font-semibold text-forest">3 mo</p>
            <p className="mt-1 text-[11px] font-semibold tracking-wider text-forest/80 uppercase">Consistent use</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Marquee() {
  const words = [
    "30+ Herbs",
    "6+ Bhasmas",
    "Kesar",
    "Swarna Bhasma",
    "Shilajit",
    "Preservative free",
    "Plain-box delivery",
    "Rooted in Tradition",
  ];
  const row = [...words, ...words];
  return (
    <div className="overflow-hidden bg-forest py-5 text-ivory" aria-hidden>
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-2xl italic">
            {w}
            <span className="text-saffron">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
