import { env } from "../config/env.js";

const demoUser = {
  id: "user_demo_001",
  name: "ClinicSync Demo User",
  email: env.demoEmail.toLowerCase(),
};

export function authenticateUser(email, password) {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();

  if (normalizedEmail !== demoUser.email || password !== env.demoPassword) {
    return null;
  }

  return demoUser;
}
