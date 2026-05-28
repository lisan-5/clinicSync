import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Plus, Sparkles, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { Navbar } from "@/components/Navbar";
import { AppointmentCard } from "@/components/AppointmentCard";
import { CountUp } from "@/components/CountUp";
import { Sparkline } from "@/components/Sparkline";
import { Spotlight } from "@/components/Spotlight";
import { useAuth } from "@/lib/auth";
import { listAppointments, type Appointment, DOCTORS } from "@/lib/appointments";

export const Route = createFileRoute("/appointments/")({
  head: () => ({
    meta: [
      { title: "Appointments — ClinicSync" },
      { name: "description", content: "Your upcoming and past clinic appointments." },
    ],
  }),
  component: AppointmentsPage,
});

type Filter = "upcoming" | "all" | "past";

function AppointmentsPage() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Appointment[] | null>(null);
  const [filter, setFilter] = useState<Filter>("upcoming");

  useEffect(() => {
    if (token === null && typeof window !== "undefined") {
      const t = setTimeout(() => {
        if (!localStorage.getItem("clinic.auth")) navigate({ to: "/login", replace: true });
      }, 50);
      return () => clearTimeout(t);
    }
  }, [token, navigate]);

  useEffect(() => {
    const t = setTimeout(() => setItems(listAppointments()), 320);
    return () => clearTimeout(t);
  }, []);

  const stats = useMemo(() => {
    const list = items ?? [];
    const now = Date.now();
    const upcoming = list.filter((a) => new Date(a.date).getTime() >= now);
    // 8-week trend leading up to now
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const buckets = Array.from({ length: 8 }).map((_, i) => {
      const end = now + (i - 3) * weekMs;
      const start = end - weekMs;
      return list.filter((a) => {
        const t = new Date(a.date).getTime();
        return t >= start && t < end;
      }).length;
    });
    return {
      total: list.length,
      upcoming: upcoming.length,
      past: list.length - upcoming.length,
      next: upcoming.sort((a, b) => +new Date(a.date) - +new Date(b.date))[0],
      trend: buckets,
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return [];
    const now = Date.now();
    const sorted = [...items].sort((a, b) => +new Date(a.date) - +new Date(b.date));
    if (filter === "upcoming") return sorted.filter((a) => +new Date(a.date) >= now);
    if (filter === "past") return sorted.filter((a) => +new Date(a.date) < now).reverse();
    return sorted;
  }, [items, filter]);

  const featuredAndRest = useMemo(() => {
    if (!filtered.length) return { featured: null, rest: [] as Appointment[] };
    if (filter === "past") return { featured: null, rest: filtered };
    const [featured, ...rest] = filtered;
    return { featured, rest };
  }, [filtered, filter]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-[1240px] px-6 py-10 lg:px-10 lg:py-14">
        {/* Editorial header */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative isolate flex flex-col gap-6 overflow-hidden rounded-3xl border border-border bg-card/30 px-6 py-10 backdrop-blur-sm lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-12"
        >
          <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-60" />
          <Spotlight />

          <div className="max-w-[640px]">
            <p className="eyebrow">{format(new Date(), "EEEE · MMMM d, yyyy")}</p>
            <h1 className="mt-3 font-serif text-[44px] leading-[1] tracking-tight text-ink sm:text-[56px]">
              Good {greeting()},{" "}
              <em className="text-primary not-italic font-serif italic">
                {user?.name?.split(" ")[0] ?? "friend"}
              </em>
              .
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              {stats.next
                ? `Your next visit with ${stats.next.doctorName} is ${format(new Date(stats.next.date), "EEEE 'at' h:mm a")}.`
                : "Nothing on the calendar yet — a fine excuse to book something."}
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-[11px] text-muted-foreground">
              <kbd className="rounded border border-border bg-card/60 px-1.5 py-0.5 font-mono text-[10px]">⌘</kbd>
              <kbd className="rounded border border-border bg-card/60 px-1.5 py-0.5 font-mono text-[10px]">K</kbd>
              <span>to open quick actions</span>
            </p>
          </div>

          <Link
            to="/appointments/new"
            className="group relative inline-flex h-12 items-center gap-2 self-start overflow-hidden rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-all hover:shadow-[var(--shadow-glow)] lg:self-end"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
            Book appointment
          </Link>
        </motion.section>

        {/* Bento stats */}
        <section className="mt-8 grid gap-4 md:grid-cols-12">
          <TrendTile span="md:col-span-5" total={stats.total} trend={stats.trend} />
          <StatTile span="md:col-span-4" eyebrow="Upcoming" value={stats.upcoming} caption="On your calendar" accent />
          <StatTile span="md:col-span-3" eyebrow="Completed" value={stats.past} caption="In your history" />
        </section>

        {/* List header with filter */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Your schedule</p>
              <h2 className="mt-2 font-serif text-3xl text-ink">Appointments</h2>
            </div>

            <div className="relative inline-flex rounded-full border border-border bg-card/60 p-1 backdrop-blur">
              {(["upcoming", "all", "past"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  data-active={filter === f}
                  className="relative z-10 px-4 py-1.5 text-xs font-medium capitalize text-muted-foreground transition-colors data-[active=true]:text-primary-foreground"
                >
                  {filter === f && (
                    <motion.span
                      layoutId="filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            {items === null ? (
              <BentoSkeleton />
            ) : filtered.length === 0 ? (
              <EmptyState />
            ) : (
              <motion.div layout className="grid gap-4 md:grid-cols-12">
                <AnimatePresence mode="popLayout">
                  {featuredAndRest.featured && (
                    <div key={featuredAndRest.featured.id} className="md:col-span-7">
                      <FeaturedWrapper>
                        <AppointmentCard appt={featuredAndRest.featured} featured />
                      </FeaturedWrapper>
                    </div>
                  )}

                  {/* Side panel: next slot or insight */}
                  {featuredAndRest.featured && (
                    <motion.div
                      key="insights"
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="md:col-span-5"
                    >
                      <InsightCard count={stats.upcoming} />
                    </motion.div>
                  )}

                  {featuredAndRest.rest.map((a, i) => (
                    <div
                      key={a.id}
                      className={i % 3 === 2 ? "md:col-span-12" : "md:col-span-6"}
                    >
                      <AppointmentCard appt={a} featured={i % 3 === 2} />
                    </div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </section>

        {/* Footer note */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-[11px] text-muted-foreground">
          <span>ClinicSync · Vol. 01</span>
          <span className="font-mono">{DOCTORS.length} clinicians on staff</span>
        </footer>
      </main>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

function FeaturedWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      layout
      onMouseMove={(e) => {
        const el = e.currentTarget as HTMLElement;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}

function StatTile({
  span, eyebrow, value, caption, accent,
}: { span: string; eyebrow: string; value: number; caption: string; accent?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 28 }}
      whileHover={{ y: -2 }}
      className={`${span} relative overflow-hidden rounded-2xl border border-border bg-card/60 p-6 backdrop-blur-sm transition-shadow hover:shadow-[var(--shadow-elevated)]`}
    >
      {accent && (
        <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/20 blur-2xl" />
      )}
      <p className="eyebrow">{eyebrow}</p>
      <p className="mt-6 font-serif text-[64px] leading-none text-ink tabular-nums">
        <CountUp value={value} />
      </p>
      <p className="mt-3 text-xs text-muted-foreground">{caption}</p>
      {accent && (
        <span className="absolute bottom-5 right-5 grid h-9 w-9 place-items-center rounded-full border border-primary/40 bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </span>
      )}
    </motion.div>
  );
}

function TrendTile({ span, total, trend }: { span: string; total: number; trend: number[] }) {
  const delta = trend.slice(-3).reduce((a, b) => a + b, 0) - trend.slice(0, 3).reduce((a, b) => a + b, 0);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 28 }}
      whileHover={{ y: -2 }}
      className={`${span} relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card/60 p-6 backdrop-blur-sm transition-shadow hover:shadow-[var(--shadow-elevated)]`}
    >
      <span className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">Total appointments</p>
          <p className="mt-6 font-serif text-[64px] leading-none text-ink tabular-nums">
            <CountUp value={total} />
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/60 px-2.5 py-1 text-[10px] font-medium text-primary">
          <TrendingUp className="h-3 w-3" />
          {delta >= 0 ? "+" : ""}{delta} vs prev.
        </span>
      </div>
      <div className="mt-auto pt-6">
        <Sparkline values={trend} height={48} />
        <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">8-week activity</p>
      </div>
    </motion.div>
  );
}

function InsightCard({ count }: { count: number }) {
  return (
    <div className="group relative h-full overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card-elevated to-card p-6 transition-shadow hover:shadow-[var(--shadow-elevated)]">
      <span className="pointer-events-none absolute -top-20 right-0 h-60 w-60 rounded-full bg-primary/15 blur-3xl" />

      <p className="eyebrow">Next on the calendar</p>
      <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">
        {count > 0 ? (
          <>
            You have <em className="text-primary not-italic italic">{count}</em> visits
            <br />on the horizon.
          </>
        ) : (
          <>A clean slate. Care to plan ahead?</>
        )}
      </h3>

      <div className="mt-8 space-y-3">
        {DOCTORS.slice(0, 4).map((d) => (
          <div key={d.id} className="flex items-center justify-between border-b border-border/60 pb-3 last:border-0">
            <div className="flex items-center gap-3">
              <span
                className="grid h-8 w-8 place-items-center rounded-lg text-[11px] font-medium text-foreground/85"
                style={{ background: d.tint }}
              >
                {d.initials}
              </span>
              <div>
                <p className="text-[13px] text-ink leading-tight">{d.name}</p>
                <p className="text-[11px] text-muted-foreground">{d.specialty}</p>
              </div>
            </div>
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Available</span>
          </div>
        ))}
      </div>

      <Link
        to="/appointments/new"
        className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
      >
        Browse clinicians
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

function BentoSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-12">
      <div className="relative h-[280px] overflow-hidden rounded-2xl border border-border bg-card/40 md:col-span-7">
        <Shimmer />
      </div>
      <div className="relative h-[280px] overflow-hidden rounded-2xl border border-border bg-card/40 md:col-span-5">
        <Shimmer />
      </div>
      {[1, 2].map((i) => (
        <div key={i} className="relative h-[180px] overflow-hidden rounded-2xl border border-border bg-card/40 md:col-span-6">
          <Shimmer />
        </div>
      ))}
    </div>
  );
}

function Shimmer() {
  return (
    <span
      aria-hidden
      className="absolute inset-0"
      style={{
        background:
          "linear-gradient(90deg, transparent 0%, oklch(1 0 0 / 0.04) 50%, transparent 100%)",
        animation: "shimmer 1.8s linear infinite",
      }}
    />
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid place-items-center rounded-2xl border border-dashed border-border bg-card/30 px-6 py-20 text-center"
    >
      <p className="eyebrow">Empty calendar</p>
      <h3 className="mt-4 font-serif text-3xl text-ink">Nothing here, yet.</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        When you book a visit, it will sit beautifully right here, sorted by date.
      </p>
      <Link
        to="/appointments/new"
        className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition-all hover:shadow-[var(--shadow-glow)]"
      >
        <Plus className="h-3.5 w-3.5" />
        Book your first
      </Link>
    </motion.div>
  );
}
