import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { authenticateUser } from "../models/users.js";

export function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = authenticateUser(email, password);

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = jwt.sign(
    {
      email: user.email,
      name: user.name,
    },
    env.jwtSecret,
    {
      subject: user.id,
      expiresIn: env.jwtExpiresIn,
    },
  );

  return res.json({ token, user });
}
