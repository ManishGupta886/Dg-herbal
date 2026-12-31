import { AlertTriangle, Archive, Clock, Droplets, Flame, Flower2, Gem, Moon, Sparkles, Sun, Wheat } from "lucide-react";
import herbs from "@/assets/herbs.jpg";
import { Eyebrow, SectionTitle } from "./ui";
import { Reveal } from "./Reveal";

/* ───────── Chapter II · Treasures ───────── */
const TREASURES = [
  { icon: Flower2, name: "Kesar", note: "Hand-picked saffron threads" },
  { icon: Gem, name: "Swarna Bhasma", note: "Traditional gold ash" },
  { icon: Droplets, name: "Shilajit", note: "Himalayan mineral resin" },
  { icon: Sparkles, name: "Talmakhana", note: "Classic Ayurvedic seed" },
  { icon: Flame, name: "Dal Chini", note: "Warming cinnamon bark" },
  { icon: Wheat, name: "Choti Elaichi", note: "Aromatic green cardamom" },
];

export function Treasures() {
  return (
    <section id="treasures" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Chapter II · The Treasures</Eyebrow>
            <SectionTitle>
              What&rsquo;s in <span className="italic text-gold">the jar</span>
            </SectionTitle>
          </Reveal>
          <Reveal delay={120}>
            <p className="max-w-lg text-lg leading-relaxed text-muted lg:ml-auto">
              Blend with Kesar Swarna Bhasma, 6+ bhasmas and 30+ herbs — combined the traditional way, with nothing
              added to preserve it.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="relative overflow-hidden rounded-[2rem]">
            <img src={herbs} alt="Brass bowls of saffron, cardamom, cinnamon and Ayurvedic herbs" className="h-full min-h-[360px] w-full object-cover" loading="lazy" />
            <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2 rounded-2xl bg-forest/90 p-4 text-center text-ivory backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5">
              {[
                ["30+", "Herbs"],
                ["6+", "Bhasmas"],
                ["0", "Preservatives"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-3xl font-semibold text-saffron sm:text-4xl">{n}</p>
                  <p className="text-[11px] tracking-widest uppercase opacity-80">{l}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {TREASURES.map((t, i) => (
              <Reveal
                key={t.name}
                delay={i * 70}
                className="group rounded-3xl border border-forest/10 bg-white/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-xl hover:shadow-gold/10"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sand text-forest transition group-hover:bg-forest group-hover:text-saffron">
                  <t.icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-forest">{t.name}</h3>
                <p className="mt-1 text-sm text-muted">{t.note}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Chapter III · Virtues ───────── */
const VIRTUES = [
  {
    n: "I",
    title: "Boosts Energy & Stamina",
    text: "Maharaja Majun, a traditional Ayurvedic herbal paste, taken by the spoon.",
  },
  {
    n: "II",
    title: "Boosts Immunity & Vitality",
    text: "Kesar and Swarna Bhasma with 6+ bhasmas and 30+ herbs.",
  },
  {
    n: "III",
    title: "Supports Mental & Sexual Wellness",
    text: "Preservative free and 100% safe, as printed on the label.",
  },
];

export function Virtues() {
  return (
    <section id="virtues" className="relative overflow-hidden bg-forest py-24 text-ivory sm:py-32">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-forest-3/50 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow light className="justify-center">
            Chapter III · The Virtues
          </Eyebrow>
          <SectionTitle light>
            Three <span className="italic text-saffron">virtues</span>
          </SectionTitle>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {VIRTUES.map((v, i) => (
            <Reveal
              key={v.n}
              delay={i * 120}
              className="group relative overflow-hidden rounded-[2rem] border border-ivory/10 bg-ivory/[0.05] p-8 backdrop-blur transition duration-300 hover:-translate-y-2 hover:bg-ivory/[0.09]"
            >
              <span className="absolute -top-6 -right-2 font-display text-[8rem] leading-none font-semibold text-ivory/[0.06] italic">
                {v.n}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-full border border-saffron/60 font-display text-lg text-saffron italic">
                {v.n}
              </span>
              <h3 className="mt-8 font-display text-2xl leading-snug font-medium">{v.title}</h3>
              <p className="mt-4 leading-relaxed text-ivory/70">{v.text}</p>
              <span className="mt-8 block h-0.5 w-10 bg-saffron transition-all duration-500 group-hover:w-24" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Chapter IV · Ritual ───────── */
export function Ritual() {
  const steps = [
    {
      icon: Sun,
      time: "After breakfast",
      title: "Morning spoon",
      text: "½ tablespoon (5g–10g) with a cup of warm milk or water.",
    },
    {
      icon: Moon,
      time: "After dinner",
      title: "Night spoon",
      text: "Repeat with warm milk, as printed on the label.",
    },
    {
      icon: Clock,
      time: "3 months",
      title: "Stay consistent",
      text: "Use daily for 3 months for best results.",
    },
  ];

  return (
    <section id="ritual" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <Eyebrow>Chapter IV · The Ritual</Eyebrow>
          <SectionTitle>
            How to <span className="italic text-gold">take it</span>
          </SectionTitle>
          <p className="mt-6 text-lg text-muted">Take 5g to 10g twice daily with warm milk or water.</p>
        </Reveal>

        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="absolute top-[3.1rem] right-[16%] left-[16%] hidden h-px border-t-2 border-dashed border-gold/40 md:block" />
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 110} className="relative text-center">
              <span className="relative z-10 mx-auto grid h-[6.2rem] w-[6.2rem] place-items-center rounded-full border-8 border-ivory bg-saffron text-forest shadow-xl shadow-saffron/30">
                <s.icon size={34} />
              </span>
              <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-gold uppercase">{s.time}</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-forest">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-muted">{s.text}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          <Reveal className="flex gap-5 rounded-3xl border border-maroon/20 bg-maroon/[0.05] p-7">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-maroon text-ivory">
              <AlertTriangle size={22} />
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-maroon">Caution</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">
                For men 18+ years only. To be taken under medical supervision only.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="flex gap-5 rounded-3xl border border-forest/15 bg-forest/[0.04] p-7">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest text-saffron">
              <Archive size={22} />
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-forest">Storage</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">
                Store in a cool, dry &amp; dark place. Protect from light. Keep tightly closed.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
