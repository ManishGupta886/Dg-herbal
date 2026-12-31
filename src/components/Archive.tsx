import { useRef, useState, type FormEvent, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, Loader2, MapPin, PackageCheck } from "lucide-react";
import majun from "@/assets/majun.jpg";
import powerup from "@/assets/powerup.jpg";
import herbs from "@/assets/herbs.jpg";
import box from "@/assets/box.jpg";
import { Button, Eyebrow, Input, SectionTitle } from "./ui";
import { Reveal } from "./Reveal";
import { ApiError, checkDelivery } from "@/lib/api";
import { fmtShort } from "@/lib/format";

const SLIDES = [
  { img: majun, title: "Maharaja Majun", sub: "The signature herbal paste", tall: true },
  { img: herbs, title: "The ingredients", sub: "Saffron, cardamom, cinnamon & more", tall: false },
  { img: powerup, title: "Power Up", sub: "Herbal tablets, 30 per bottle", tall: true },
  { img: box, title: "Plain outer box", sub: "No product details outside", tall: false },
];

export function Archive() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!track.current) return;
    drag.current = { down: true, x: e.clientX, left: track.current.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down || !track.current || e.pointerType === "touch") return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) {
      d.moved = true;
      setDragging(true);
    }
    track.current.scrollLeft = d.left - dx;
  };
  const end = () => {
    drag.current.down = false;
    setDragging(false);
  };
  const nudge = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * 420, behavior: "smooth" });

  return (
    <section id="archive" className="overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Chapter VI · The Archive</Eyebrow>
            <SectionTitle>
              A closer <span className="italic text-gold">look</span>
            </SectionTitle>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:block">Drag to turn the archive</span>
            <button onClick={() => nudge(-1)} aria-label="Previous" className="grid h-12 w-12 place-items-center rounded-full border border-forest/20 text-forest transition hover:bg-forest hover:text-ivory">
              <ArrowLeft size={18} />
            </button>
            <button onClick={() => nudge(1)} aria-label="Next" className="grid h-12 w-12 place-items-center rounded-full border border-forest/20 text-forest transition hover:bg-forest hover:text-ivory">
              <ArrowRight size={18} />
            </button>
          </div>
        </Reveal>
      </div>

      <div
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        className={`no-scrollbar mt-12 flex gap-5 overflow-x-auto px-5 pb-4 sm:px-[max(2rem,calc((100vw-80rem)/2+2rem))] ${
          dragging ? "cursor-grabbing" : "cursor-grab snap-x snap-mandatory"
        }`}
      >
        {SLIDES.map((s) => (
          <figure
            key={s.title}
            className={`group relative shrink-0 snap-center overflow-hidden rounded-[2rem] ${
              s.tall ? "h-[460px] w-[300px] sm:w-[360px]" : "h-[460px] w-[300px] sm:h-[400px] sm:w-[520px]"
            }`}
          >
            <img src={s.img} alt={s.title} draggable={false} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-transparent to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-6 text-ivory">
              <p className="font-display text-2xl font-medium">{s.title}</p>
              <p className="text-sm text-ivory/75">{s.sub}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <Delivery />
    </section>
  );
}

function Delivery() {
  const [pin, setPin] = useState("");
  const [state, setState] = useState<{ loading?: boolean; error?: string; result?: { from: string; to: string } }>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState({ loading: true });
    try {
      const result = await checkDelivery(pin.trim());
      setState({ result });
    } catch (err) {
      setState({ error: err instanceof ApiError ? err.message : "Couldn't check right now." });
    }
  };

  return (
    <div className="mx-auto mt-24 max-w-7xl px-5 sm:px-8">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-forest text-ivory lg:grid-cols-2">
        <Reveal className="relative min-h-[300px]">
          <img src={box} alt="Plain kraft delivery box tied with twine" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        </Reveal>
        <Reveal delay={100} className="p-8 sm:p-12 lg:p-14">
          <Eyebrow light>Delivery</Eyebrow>
          <h2 className="font-display text-4xl leading-tight font-medium sm:text-5xl">
            From our hands <span className="italic text-saffron">to your door</span>
          </h2>
          <p className="mt-5 flex items-start gap-3 text-ivory/75">
            <PackageCheck className="mt-0.5 shrink-0 text-saffron" size={20} />
            Orders are sent in plain outer boxes with no product details outside.
          </p>

          <form onSubmit={submit} className="mt-8">
            <label htmlFor="pin" className="mb-2 block text-xs font-semibold tracking-widest text-saffron uppercase">
              Check delivery date
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <MapPin size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-forest/50" />
                <Input
                  id="pin"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit pincode"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  className="pl-11"
                />
              </div>
              <Button variant="gold" disabled={pin.length !== 6 || state.loading}>
                {state.loading ? <Loader2 className="animate-spin" size={18} /> : "Check"}
              </Button>
            </div>
            {state.error && <p className="mt-3 text-sm text-red-300">{state.error}</p>}
            {state.result && (
              <p className="pop mt-4 flex items-center gap-3 rounded-2xl bg-ivory/10 p-4 text-sm">
                <CalendarCheck className="text-saffron" size={22} />
                <span>
                  Expected delivery between{" "}
                  <b className="text-saffron">
                    {fmtShort(state.result.from)} – {fmtShort(state.result.to)}
                  </b>
                </span>
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </div>
  );
}
