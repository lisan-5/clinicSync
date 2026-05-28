import { useEffect, useRef } from "react";

export function Spotlight({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    const parent = el.parentElement;
    parent?.addEventListener("mousemove", handler);
    return () => parent?.removeEventListener("mousemove", handler);
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${className}`}
      style={{
        background:
          "radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), oklch(0.6 0.22 268 / 0.18), transparent 60%)",
      }}
    />
  );
}
