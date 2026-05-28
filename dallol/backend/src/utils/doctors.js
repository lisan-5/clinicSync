export const doctors = [
  {
    id: "d1",
    name: "Dr. Amara Okafor",
    specialty: "Cardiology",
    initials: "AO",
    tint: "#fee2e2",
  },
  {
    id: "d2",
    name: "Dr. Liam Chen",
    specialty: "Dermatology",
    initials: "LC",
    tint: "#dcfce7",
  },
  {
    id: "d3",
    name: "Dr. Sofia Reyes",
    specialty: "General Practice",
    initials: "SR",
    tint: "#dbeafe",
  },
  {
    id: "d4",
    name: "Dr. Noah Park",
    specialty: "Pediatrics",
    initials: "NP",
    tint: "#fef3c7",
  },
  {
    id: "d5",
    name: "Dr. Ines Haddad",
    specialty: "Neurology",
    initials: "IH",
    tint: "#f3e8ff",
  },
  {
    id: "d6",
    name: "Dr. Marcus Hale",
    specialty: "Orthopedics",
    initials: "MH",
    tint: "#cffafe",
  },
];

export function findDoctorById(doctorId) {
  return doctors.find((doctor) => doctor.id === doctorId);
}
