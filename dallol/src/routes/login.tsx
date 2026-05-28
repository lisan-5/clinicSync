import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/Navbar";
import { useTheme } from "@/lib/theme";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — ClinicSync" },
      { name: "description", content: "Sign in to manage your clinic appointments." },
    ],
  }),
  component: LoginPage,
});

type Form = { email: string; password: string };

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitErr, setSubmitErr] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({
    defaultValues: { email: "demo@clinicsync.io", password: "demo1234" },
  });

  const onSubmit = async (data: Form) => {
    setSubmitErr(null);
    try {
      await login(data.email, data.password);
      navigate({ to: "/appointments" });
    } catch (e) {
      setSubmitErr(e instanceof Error ? e.message : "Sign in failed");
    }
  };

  const { theme, toggle } = useTheme();

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Floating theme toggle */}
      <div className="absolute right-6 top-6 z-20">
        <ThemeToggle theme={theme} onToggle={toggle} />
      </div>

      {/* Ambient glows */}
      <div className="glow-spot left-[-10%] top-[-10%] h-[420px] w-[420px] rounded-full"
        style={{ background: "oklch(0.55 0.22 268)" }} />
      <div className="glow-spot bottom-[-15%] right-[-5%] h-[520px] w-[520px] rounded-full"
        style={{ background: "oklch(0.5 0.2 290)" }} />


      <div className="relative mx-auto grid min-h-screen max-w-[1240px] grid-cols-1 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10">
        {/* Brand panel */}
        <motion.aside
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="hidden flex-col justify-between py-12 lg:flex"
        >
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-2xl text-ink">ClinicSync</span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              — Care, scheduled.
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[520px]"
          >
            <p className="eyebrow">Vol. 01 — A quieter waiting room.</p>
            <h1 className="mt-5 font-serif text-[64px] leading-[0.98] tracking-tight text-ink">
              The appointment, <em className="text-primary not-italic font-serif italic">considered.</em>
            </h1>
            <p className="mt-6 max-w-[440px] text-[15px] leading-relaxed text-muted-foreground">
              A scheduling workspace designed with the patience of a journal and the precision of a clinic. No noise. No urgency theater. Just the next visit, on time.
            </p>

            <div className="mt-12 grid grid-cols-3 gap-4">
              {[
                { k: "Avg. booking time", v: "00:38" },
                { k: "Specialties", v: "12" },
                { k: "Clinics live", v: "240+" },
              ].map((s) => (
                <div key={s.k} className="border-l border-border-strong/60 pl-4">
                  <p className="eyebrow">{s.k}</p>
                  <p className="mt-1.5 font-serif text-2xl text-ink">{s.v}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <p className="text-[11px] text-muted-foreground">
            © 2026 ClinicSync · Crafted with care.
          </p>
        </motion.aside>

        {/* Form */}
        <main className="flex items-center justify-center py-12">
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }}
            className="relative w-full max-w-[420px]"
          >
            <div className="relative overflow-hidden rounded-[20px] border border-border bg-card/60 p-8 backdrop-blur-xl shadow-[var(--shadow-elevated)] grain">
              <Reveal>
                <p className="eyebrow">Sign in</p>
                <h2 className="mt-3 font-serif text-4xl leading-tight text-ink">Welcome back.</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pick up where you left off.
                </p>
              </Reveal>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
                <Reveal>
                  <FloatingInput
                    id="email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    error={errors.email?.message}
                    register={register("email", { required: "Email is required" })}
                  />
                </Reveal>
                <Reveal>
                  <FloatingInput
                    id="password"
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    error={errors.password?.message}
                    register={register("password", {
                      required: "Password is required",
                      minLength: { value: 4, message: "At least 4 characters" },
                    })}
                  />
                </Reveal>

                {submitErr && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-destructive"
                  >
                    {submitErr}
                  </motion.p>
                )}

                <Reveal>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.005 }}
                    whileTap={{ scale: 0.99 }}
                    className="group relative mt-2 inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-primary text-sm font-medium text-primary-foreground transition-all hover:shadow-[var(--shadow-glow)] disabled:opacity-60"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </motion.button>
                </Reveal>

                <Reveal>
                  <p className="pt-1 text-center text-[11px] text-muted-foreground">
                    Demo: any email · password ≥ 4 chars
                  </p>
                </Reveal>
              </form>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function Reveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  );
}

function FloatingInput({
  id, label, type, autoComplete, error, register,
}: {
  id: string;
  label: string;
  type: string;
  autoComplete?: string;
  error?: string;
  register: ReturnType<ReturnType<typeof useForm<Form>>["register"]>;
}) {
  return (
    <div className="group relative">
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder=" "
        {...register}
        className="peer h-12 w-full rounded-xl border border-input bg-background/40 px-3.5 pt-4 text-sm text-ink outline-none transition-all placeholder-transparent focus:border-ring focus:shadow-[var(--shadow-ring)]"
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground transition-all peer-focus:top-3 peer-focus:translate-y-0 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-[0.16em] peer-focus:text-primary peer-[&:not(:placeholder-shown)]:top-3 peer-[&:not(:placeholder-shown)]:translate-y-0 peer-[&:not(:placeholder-shown)]:text-[10px] peer-[&:not(:placeholder-shown)]:uppercase peer-[&:not(:placeholder-shown)]:tracking-[0.16em]"
      >
        {label}
      </label>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}
