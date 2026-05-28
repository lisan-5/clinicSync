import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { LiveClock } from "@/components/LiveClock";
import { CommandKButton } from "@/components/CommandPalette";

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-border/70 bg-background/70 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6">
        <Link to="/appointments" className="flex items-baseline gap-2">
          <span className="font-serif text-2xl leading-none text-ink">ClinicSync</span>
          <span className="hidden text-[10px] uppercase tracking-[0.22em] text-muted-foreground sm:inline">
            — Care, scheduled.
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <LiveClock />
          <CommandKButton />
          <ThemeToggle theme={theme} onToggle={toggle} />

          {user && (
            <>
              <span className="hidden h-8 w-px bg-border sm:block" />
              <div className="hidden text-right sm:block">
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground leading-none">
                  Signed in
                </p>
                <p className="mt-1 text-sm font-medium text-foreground/90 leading-tight">{user.name}</p>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/login" });
                }}
                className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-border-strong/70 px-3.5 text-xs font-medium text-foreground/80 transition-all hover:border-foreground/40 hover:text-foreground"
              >
                <LogOut className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                Sign out
              </button>
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}

export function ThemeToggle({ theme, onToggle }: { theme: "light" | "dark"; onToggle: () => void }) {
  const isDark = theme === "dark";
  return (
    <button
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="group relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-border-strong/70 text-foreground/80 transition-all hover:border-foreground/40 hover:text-foreground"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 grid place-items-center"
        >
          {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
