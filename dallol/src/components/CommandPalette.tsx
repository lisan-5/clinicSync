import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import { Calendar, LogOut, Moon, Plus, Search, Stethoscope, Sun, ArrowRight } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";

type Action = {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
  group: "Navigate" | "Actions" | "Preferences";
};

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { toggle, theme } = useTheme();
  const { logout, user } = useAuth();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const actions: Action[] = useMemo(
    () => [
      { id: "go-dash", label: "Go to dashboard", icon: Calendar, group: "Navigate", run: () => navigate({ to: "/appointments" }) },
      { id: "go-new", label: "Book a new appointment", hint: "N", icon: Plus, group: "Actions", run: () => navigate({ to: "/appointments/new" }) },
      { id: "clinicians", label: "Browse clinicians", icon: Stethoscope, group: "Navigate", run: () => navigate({ to: "/appointments/new" }) },
      { id: "theme", label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode", icon: theme === "dark" ? Sun : Moon, group: "Preferences", run: toggle },
      ...(user
        ? [{ id: "logout", label: "Sign out", icon: LogOut, group: "Actions" as const, run: () => { logout(); navigate({ to: "/login" }); } }]
        : []),
    ],
    [navigate, toggle, theme, logout, user]
  );

  const filtered = q.trim()
    ? actions.filter((a) => a.label.toLowerCase().includes(q.toLowerCase()))
    : actions;

  const grouped = filtered.reduce<Record<string, Action[]>>((acc, a) => {
    (acc[a.group] ||= []).push(a);
    return acc;
  }, {});

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[60] grid place-items-start justify-center bg-background/60 px-4 pt-[14vh] backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: -12, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -8, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[560px] overflow-hidden rounded-2xl border border-border-strong bg-card/95 shadow-[var(--shadow-elevated)] backdrop-blur-xl"
          >
            <span className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[140%] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

            <div className="relative flex items-center gap-3 border-b border-border px-4 py-3.5">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search actions, doctors, pages…"
                className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted-foreground/70"
              />
              <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline">ESC</kbd>
            </div>

            <div className="relative max-h-[60vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="p-8 text-center text-sm text-muted-foreground">No matches for "{q}"</p>
              ) : (
                Object.entries(grouped).map(([group, items]) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <p className="px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{group}</p>
                    {items.map((a) => {
                      const Icon = a.icon;
                      return (
                        <button
                          key={a.id}
                          onClick={() => {
                            a.run();
                            setOpen(false);
                          }}
                          className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent"
                        >
                          <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                          <span className="flex-1">{a.label}</span>
                          <ArrowRight className="h-3.5 w-3.5 -translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="relative flex items-center justify-between border-t border-border bg-card/60 px-4 py-2.5 text-[10px] text-muted-foreground">
              <span className="font-mono">ClinicSync ⌘</span>
              <span className="flex items-center gap-1.5">
                Built with
                <span className="inline-block h-1 w-1 animate-pulse rounded-full bg-primary" />
                care
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CommandKButton() {
  const trigger = () => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
  };
  return (
    <button
      onClick={trigger}
      aria-label="Open command palette"
      className="group hidden h-9 items-center gap-2 rounded-full border border-border-strong/70 px-3 text-xs text-muted-foreground transition-all hover:border-foreground/40 hover:text-foreground md:inline-flex"
    >
      <Search className="h-3.5 w-3.5" />
      <span>Quick actions</span>
      <kbd className="rounded border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium">⌘K</kbd>
    </button>
  );
}
