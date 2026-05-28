import { useEffect, useState } from "react";

export function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);
  if (!now) return null;
  const hh = now.getHours().toString().padStart(2, "0");
  const mm = now.getMinutes().toString().padStart(2, "0");
  const ss = now.getSeconds().toString().padStart(2, "0");
  return (
    <div className="hidden items-center gap-2 rounded-full border border-border-strong/60 bg-card/40 px-3 py-1.5 text-[11px] text-muted-foreground md:inline-flex">
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-70" />
        <span className="relative h-full w-full rounded-full bg-success" />
      </span>
      <span className="font-mono tabular-nums text-foreground/85">
        {hh}:{mm}
        <span className="text-muted-foreground/60">:{ss}</span>
      </span>
    </div>
  );
}
