import { Router } from "express";
import { internshipController } from "./internship.controller.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";

export const internshipRouter = Router();

internshipRouter.get("/", asyncHandler(internshipController.list));
internshipRouter.get("/:id", asyncHandler(internshipController.getById));
internshipRouter.post(
  "/",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  asyncHandler(internshipController.create)
);
internshipRouter.patch(
  "/:id",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  asyncHandler(internshipController.update)
);
