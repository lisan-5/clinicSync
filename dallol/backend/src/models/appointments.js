import { randomUUID } from "crypto";
import { doctors, findDoctorById } from "../utils/doctors.js";

const appointments = [];

function appointmentStatus(date) {
  return new Date(date).getTime() < Date.now() ? "completed" : "upcoming";
}

function createSeedDate(offsetDays, hour) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(hour, 30, 0, 0);
  return date.toISOString();
}

function ensureSeedAppointments(userId) {
  const hasExistingAppointments = appointments.some((appointment) => appointment.userId === userId);

  if (hasExistingAppointments) {
    return;
  }

  const seedData = [
    {
      doctor: doctors[0],
      date: createSeedDate(2, 9),
      reason: "Annual cardiac check-up and ECG review.",
      patientName: "Amina Hassan",
    },
    {
      doctor: doctors[2],
      date: createSeedDate(5, 11),
      reason: "Persistent fatigue follow-up.",
      patientName: "Michael Tesfaye",
    },
    {
      doctor: doctors[1],
      date: createSeedDate(-3, 14),
      reason: "Mole inspection completed.",
      patientName: "Sara Mohammed",
    },
  ];

  for (const seed of seedData) {
    appointments.push({
      id: randomUUID(),
      userId,
      patientName: seed.patientName,
      doctorId: seed.doctor.id,
      doctorName: seed.doctor.name,
      specialty: seed.doctor.specialty,
      date: seed.date,
      reason: seed.reason,
      status: appointmentStatus(seed.date),
      createdAt: new Date().toISOString(),
    });
  }
}

export function listAppointments(userId) {
  ensureSeedAppointments(userId);

  return appointments
    .filter((appointment) => appointment.userId === userId)
    .map((appointment) => ({
      ...appointment,
      status: appointmentStatus(appointment.date),
    }))
    .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime());
}

export function createAppointment(userId, input) {
  const doctor = findDoctorById(input.doctorId);

  if (!doctor) {
    const error = new Error("Selected doctor does not exist.");
    error.statusCode = 400;
    throw error;
  }

  const date = new Date(input.date);

  if (Number.isNaN(date.getTime())) {
    const error = new Error("Appointment date must be a valid date.");
    error.statusCode = 400;
    throw error;
  }

  const appointment = {
    id: randomUUID(),
    userId,
    patientName: input.patientName.trim(),
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    date: date.toISOString(),
    reason: input.reason.trim(),
    status: appointmentStatus(date),
    createdAt: new Date().toISOString(),
  };

  appointments.push(appointment);
  return appointment;
}
