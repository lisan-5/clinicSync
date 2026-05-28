export type Appointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string; // ISO
  reason: string;
  createdAt: string;
};

export const DOCTORS = [
  { id: "d1", name: "Dr. Amara Okafor", specialty: "Cardiology", initials: "AO", tint: "oklch(0.92 0.06 25)" },
  { id: "d2", name: "Dr. Liam Chen", specialty: "Dermatology", initials: "LC", tint: "oklch(0.92 0.06 160)" },
  { id: "d3", name: "Dr. Sofia Reyes", specialty: "General Practice", initials: "SR", tint: "oklch(0.92 0.06 269)" },
  { id: "d4", name: "Dr. Noah Park", specialty: "Pediatrics", initials: "NP", tint: "oklch(0.92 0.06 75)" },
  { id: "d5", name: "Dr. Ines Haddad", specialty: "Neurology", initials: "IH", tint: "oklch(0.92 0.06 320)" },
  { id: "d6", name: "Dr. Marcus Hale", specialty: "Orthopedics", initials: "MH", tint: "oklch(0.92 0.06 200)" },
];

const KEY = "clinic.appointments";

function seed(): Appointment[] {
  const now = new Date();
  const mk = (offsetDays: number, d: typeof DOCTORS[number], reason: string): Appointment => {
    const date = new Date(now);
    date.setDate(date.getDate() + offsetDays);
    date.setHours(9 + ((offsetDays + 24) % 8), 30, 0, 0);
    return {
      id: crypto.randomUUID(),
      doctorId: d.id,
      doctorName: d.name,
      specialty: d.specialty,
      date: date.toISOString(),
      reason,
      createdAt: new Date().toISOString(),
    };
  };
  return [
    mk(2, DOCTORS[0], "Annual cardiac check-up and ECG review."),
    mk(5, DOCTORS[2], "Persistent fatigue follow-up."),
    mk(-3, DOCTORS[1], "Mole inspection — completed."),
    mk(9, DOCTORS[4], "Recurring migraine evaluation."),
  ];
}

export function listAppointments(): Appointment[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function createAppointment(input: Omit<Appointment, "id" | "createdAt" | "doctorName" | "specialty">): Appointment {
  const doc = DOCTORS.find((d) => d.id === input.doctorId);
  if (!doc) throw new Error("Doctor not found");
  const appt: Appointment = {
    ...input,
    id: crypto.randomUUID(),
    doctorName: doc.name,
    specialty: doc.specialty,
    createdAt: new Date().toISOString(),
  };
  const all = listAppointments();
  const next = [appt, ...all];
  localStorage.setItem(KEY, JSON.stringify(next));
  return appt;
}
