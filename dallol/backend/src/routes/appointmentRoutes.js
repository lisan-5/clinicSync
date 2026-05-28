import { Router } from "express";
import {
  getAppointments,
  postAppointment,
} from "../controllers/appointmentController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const appointmentRoutes = Router();

appointmentRoutes.use(requireAuth);
appointmentRoutes.get("/", asyncHandler(getAppointments));
appointmentRoutes.post("/", asyncHandler(postAppointment));
