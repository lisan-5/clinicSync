import { createAppointment, listAppointments } from "../models/appointments.js";

function validateCreateAppointmentBody(body) {
  const requiredFields = ["patientName", "doctorId", "date", "reason"];

  for (const field of requiredFields) {
    if (!String(body[field] ?? "").trim()) {
      return `${field} is required.`;
    }
  }

  if (String(body.patientName).trim().length < 2) {
    return "Patient name must be at least 2 characters.";
  }

  if (String(body.reason).trim().length < 8) {
    return "Reason must be at least 8 characters.";
  }

  return null;
}

export function getAppointments(req, res) {
  const appointments = listAppointments(req.user.id);
  return res.json({ appointments });
}

export function postAppointment(req, res) {
  const validationError = validateCreateAppointmentBody(req.body);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const appointment = createAppointment(req.user.id, req.body);
  return res.status(201).json({ appointment });
}
