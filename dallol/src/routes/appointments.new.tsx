import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Confetti } from "@/components/Confetti";
import { useAuth } from "@/lib/auth";
import { DOCTORS, createAppointment } from "@/lib/appointments";

export const Route = createFileRoute("/appointments/new")({
  head: () => ({
    meta: [
      { title: "Book appointment — ClinicSync" },
      { name: "description", content: "Schedule a new clinic visit in seconds." },
    ],
  }),
  component: NewAppointmentPage,
});

type Form = {
  doctorId: string;
  date: string;
  time: string;
  reason: string;
};

function NewAppointmentPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (token === null && typeof window !== "undefined") {
      const t = setTimeout(() => {
        if (!localStorage.getItem("clinic.auth")) navigate({ to: "/login", replace: true });
      }, 50);
      return () => clearTimeout(t);
    }
  }, [token, navigate]);

  const today = new Date().toISOString().slice(0, 10);
  const { control, register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<Form>({
    defaultValues: { doctorId: "", date: today, time: "10:00", reason: "" },
  });

  const selectedDoctor = watch("doctorId");

  const onSubmit = async (data: Form) => {
    const iso = new Date(`${data.date}T${data.time}:00`).toISOString();
    await new Promise((r) => setTimeout(r, 650));
    createAppointment({ doctorId: data.doctorId, date: iso, reason: data.reason });
    setSuccess(true);
    setTimeout(() => navigate({ to: "/appointments" }), 1100);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-[920px] px-6 py-12 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            to="/appointments"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            Back to dashboard
          </Link>

          <p className="eyebrow mt-8">New appointment</p>
          <h1 className="mt-3 font-serif text-[48px] leading-[1] tracking-tight text-ink sm:text-[56px]">
            Let's find you a <em className="text-primary not-italic italic">good time.</em>
          </h1>
          <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-muted-foreground">
            Pick a clinician, choose a slot, share a few words. We'll handle the rest.
          </p>
        </motion.div>

        <div className="mt-10 h-px bg-border" />

        <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-14">
          {/* Doctor */}
          <Section index="I." title="Select a clinician">
            <Controller
              control={control}
              name="doctorId"
              rules={{ required: "Please choose a clinician" }}
              render={({ field }) => (
                <div className="grid gap-3 sm:grid-cols-2">
                  {DOCTORS.map((d) => {
                    const active = field.value === d.id;
                    return (
                      <motion.button
                        type="button"
                        key={d.id}
                        onClick={() => field.onChange(d.id)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.99 }}
                        className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card/60 p-4 text-left backdrop-blur-sm transition-colors hover:border-border-strong"
                      >
                        {active && (
                          <motion.span
                            layoutId="doctor-ring"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-primary"
                          />
                        )}
                        {active && (
                          <span className="pointer-events-none absolute -inset-px rounded-2xl bg-primary/5" />
                        )}
                        <span
                          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-border-strong/50 text-sm font-medium text-foreground/85"
                          style={{ background: `linear-gradient(135deg, ${d.tint} 0%, oklch(0.2 0.05 275) 100%)` }}
                        >
                          {d.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-lg leading-tight text-ink">{d.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{d.specialty}</p>
                        </div>
                        <AnimatePresence>
                          {active && (
                            <motion.span
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ type: "spring", stiffness: 400, damping: 22 }}
                              className="grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground"
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            />
            {errors.doctorId && <p className="mt-3 text-xs text-destructive">{errors.doctorId.message}</p>}
          </Section>

          {/* Date & time */}
          <Section index="II." title="Pick a date & time">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Date" error={errors.date?.message}>
                <input
                  type="date"
                  min={today}
                  {...register("date", { required: "Date is required" })}
                  className="h-12 w-full rounded-xl border border-input bg-card/60 px-4 text-sm text-ink outline-none transition-all focus:border-ring focus:shadow-[var(--shadow-ring)]"
                />
              </Field>
              <Field label="Time" error={errors.time?.message}>
                <input
                  type="time"
                  {...register("time", { required: "Time is required" })}
                  className="h-12 w-full rounded-xl border border-input bg-card/60 px-4 text-sm text-ink outline-none transition-all focus:border-ring focus:shadow-[var(--shadow-ring)]"
                />
              </Field>
            </div>
          </Section>

          {/* Reason */}
          <Section index="III." title="Reason for visit">
            <Field label="A note for your clinician" error={errors.reason?.message}>
              <textarea
                rows={4}
                placeholder="A brief description of your symptoms or the purpose of this visit…"
                {...register("reason", {
                  required: "Please share a reason",
                  minLength: { value: 8, message: "At least 8 characters" },
                })}
                className="w-full resize-none rounded-xl border border-input bg-card/60 p-4 text-sm text-ink outline-none transition-all placeholder:text-muted-foreground/70 focus:border-ring focus:shadow-[var(--shadow-ring)]"
              />
            </Field>
          </Section>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-8">
            <Link
              to="/appointments"
              className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-medium text-foreground/80 transition-colors hover:border-foreground/40 hover:text-foreground"
            >
              Cancel
            </Link>
            <motion.button
              type="submit"
              disabled={isSubmitting || !selectedDoctor}
              whileHover={{ scale: 1.005 }}
              whileTap={{ scale: 0.99 }}
              className="group relative inline-flex h-11 min-w-[180px] items-center justify-center gap-2 overflow-hidden rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-all hover:shadow-[var(--shadow-glow)] disabled:opacity-50"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Booking…
                </>
              ) : (
                "Confirm booking"
              )}
            </motion.button>
          </div>
        </form>
      </main>

      <Confetti active={success} />
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="relative overflow-hidden rounded-2xl border border-border bg-card p-10 text-center shadow-[var(--shadow-elevated)]"
            >
              <span className="pointer-events-none absolute -top-20 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 380, damping: 18 }}
                className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground"
              >
                <Check className="h-7 w-7" strokeWidth={2.5} />
              </motion.div>
              <h3 className="relative mt-5 font-serif text-2xl text-ink">Appointment booked.</h3>
              <p className="relative mt-1.5 text-xs text-muted-foreground">Returning to your dashboard…</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-5 flex items-baseline gap-3">
        <span className="font-serif text-2xl italic text-primary">{index}</span>
        <h2 className="font-serif text-2xl text-ink">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="eyebrow mb-2 block">{label}</label>
      {children}
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
