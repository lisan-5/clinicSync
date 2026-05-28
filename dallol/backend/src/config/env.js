import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 5000),
  jwtSecret: process.env.JWT_SECRET ?? "clinicsync_dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:3000",
  demoEmail: process.env.DEMO_EMAIL ?? "demo@clinicsync.test",
  demoPassword: process.env.DEMO_PASSWORD ?? "password123",
};
