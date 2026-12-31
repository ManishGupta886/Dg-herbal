import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

/* ───────── Buttons ───────── */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "gold" | "ghost" | "light";
  size?: "md" | "lg" | "sm";
};

export function Button({ variant = "primary", size = "md", className, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]",
        size === "sm" && "px-4 py-2 text-sm",
        size === "md" && "px-6 py-3 text-sm",
        size === "lg" && "px-8 py-4 text-base",
        variant === "primary" && "bg-forest text-ivory shadow-lg shadow-forest/20 hover:bg-forest-3 hover:-translate-y-0.5",
        variant === "gold" && "bg-saffron text-forest shadow-lg shadow-saffron/30 hover:bg-[#efb544] hover:-translate-y-0.5",
        variant === "ghost" && "border border-forest/25 text-forest hover:border-forest hover:bg-forest/5",
        variant === "light" && "border border-ivory/30 text-ivory hover:bg-ivory/10",
        className
      )}
    />
  );
}

/* ───────── Eyebrow / headings ───────── */
export function Eyebrow({ children, light, className }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p
      className={cn(
        "mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em]",
        light ? "text-saffron" : "text-gold",
        className
      )}
    >
      <span className={cn("h-px w-8", light ? "bg-saffron" : "bg-gold")} />
      {children}
    </p>
  );
}

export function SectionTitle({ children, light, className }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <h2
      className={cn(
        "font-display text-4xl leading-[1.08] font-medium tracking-tight sm:text-5xl lg:text-6xl",
        light ? "text-ivory" : "text-forest",
        className
      )}
    >
      {children}
    </h2>
  );
}

/* ───────── Form fields ───────── */
const fieldBase =
  "w-full rounded-xl border border-forest/15 bg-white/80 px-4 py-3 text-[15px] text-ink placeholder:text-muted/60 outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold tracking-wide text-forest/80 uppercase">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(fieldBase, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={cn(fieldBase, p.className)} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={cn(fieldBase, "resize-none", p.className)} />
);

/* ───────── Modal ───────── */
export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-forest/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "pop relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-ivory shadow-2xl sm:rounded-3xl",
          wide ? "sm:max-w-5xl" : "sm:max-w-lg"
        )}
      >
        <div className="flex items-center justify-between border-b border-forest/10 px-6 py-4">
          <h3 className="font-display text-xl font-semibold text-forest">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full text-forest transition hover:bg-forest/10"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
