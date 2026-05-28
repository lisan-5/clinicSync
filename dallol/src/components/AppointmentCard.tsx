import { motion } from "framer-motion";
import { ArrowUpRight, Clock } from "lucide-react";
import { format } from "date-fns";
import type { Appointment } from "@/lib/appointments";
import { DOCTORS } from "@/lib/appointments";

export function AppointmentCard({ appt, featured = false }: { appt: Appointment; featured?: boolean }) {
  const doc = DOCTORS.find((d) => d.id === appt.doctorId);
  const date = new Date(appt.date);
  const isPast = date.getTime() < Date.now();
  const initials = doc?.initials ?? appt.doctorName.split(" ").map((p) => p[0]).slice(0, 2).join("");

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ type: "spring", stiffness: 220, damping: 28 }}
      whileHover={{ y: -3 }}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card/80 backdrop-blur-sm transition-all hover:border-border-strong hover:shadow-[var(--shadow-elevated)] ${
        featured ? "p-6 md:p-7" : "p-5"
      }`}
    >
      {/* hover glow */}
      <span className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(400px circle at var(--mx,50%) var(--my,0%), oklch(0.58 0.22 268 / 0.12), transparent 40%)",
        }}
      />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border-strong/60 text-sm font-medium text-foreground/85"
            style={{ background: `linear-gradient(135deg, ${doc?.tint ?? "oklch(0.22 0.04 275)"} 0%, oklch(0.2 0.05 275) 100%)` }}
          >
            {initials}
          </span>
          <div className="min-w-0">
            <h3 className={`truncate font-serif tracking-tight text-ink ${featured ? "text-2xl" : "text-lg"}`}>
              {appt.doctorName}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{appt.specialty}</p>
          </div>
        </div>
        <StatusDot isPast={isPast} />
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="eyebrow">When</span>
          <span className={`mt-1 font-serif text-ink ${featured ? "text-2xl" : "text-xl"}`}>
            {format(date, "MMM d")}
            <span className="text-muted-foreground"> · </span>
            {format(date, "h:mm a")}
          </span>
        </div>
        {featured && (
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {relativeFromNow(date)}
          </div>
        )}
      </div>

      {appt.reason && (
        <>
          <div className="my-5 h-px bg-border" />
          <p className={`text-foreground/75 ${featured ? "text-sm" : "text-[13px] line-clamp-2"}`}>
            {appt.reason}
          </p>
        </>
      )}

      <div className="mt-5 flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-mono tabular-nums">#{appt.id.slice(0, 6).toUpperCase()}</span>
        <span className="inline-flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          View details <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>
    </motion.article>
  );
}

function StatusDot({ isPast }: { isPast: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
      <span className="relative grid h-2 w-2 place-items-center">
        <span className={`absolute inset-0 rounded-full ${isPast ? "bg-muted-foreground/40" : "bg-success"}`} />
        {!isPast && (
          <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />
        )}
      </span>
      {isPast ? "Completed" : "Upcoming"}
    </span>
  );
}

function relativeFromNow(d: Date) {
  const diff = d.getTime() - Date.now();
  const abs = Math.abs(diff);
  const days = Math.round(abs / 86400000);
  const hours = Math.round(abs / 3600000);
  if (days >= 1) return diff > 0 ? `in ${days}d` : `${days}d ago`;
  return diff > 0 ? `in ${hours}h` : `${hours}h ago`;
}
