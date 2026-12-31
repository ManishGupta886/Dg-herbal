import { useEffect, useState } from "react";
import { Leaf, Menu, PackageSearch, X } from "lucide-react";
import { Button } from "./ui";
import { cn } from "@/utils/cn";

const LINKS = [
  { href: "#treasures", label: "Treasures" },
  { href: "#virtues", label: "Virtues" },
  { href: "#ritual", label: "Ritual" },
  { href: "#power-up", label: "Power Up" },
  { href: "#reviews", label: "Reviews" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar({ onOrder, onTrack }: { onOrder: () => void; onTrack: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open ? "bg-ivory/85 shadow-[0_1px_0_rgba(14,59,46,0.08)] backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5" aria-label="DG Herbal home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest text-saffron">
            <Leaf size={18} />
          </span>
          <span className="font-display text-xl leading-none font-semibold text-forest">
            DG Herbal
            <small className="block pt-0.5 font-sans text-[9px] font-semibold tracking-[0.28em] text-gold uppercase">
              Royal Apothecary
            </small>
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-forest/75 transition hover:text-forest">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={onTrack}
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-forest/80 transition hover:bg-forest/5 sm:flex"
          >
            <PackageSearch size={16} /> Track order
          </button>
          <Button size="sm" onClick={onOrder}>
            Order now
          </Button>
          <button
            className="grid h-10 w-10 place-items-center rounded-full text-forest hover:bg-forest/5 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="pop border-t border-forest/10 px-5 pb-6 lg:hidden">
          <nav className="flex flex-col py-2" aria-label="Mobile">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-forest/5 py-3.5 font-display text-xl text-forest"
              >
                {l.label}
              </a>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                onTrack();
              }}
              className="py-3.5 text-left font-display text-xl text-forest"
            >
              Track order
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
