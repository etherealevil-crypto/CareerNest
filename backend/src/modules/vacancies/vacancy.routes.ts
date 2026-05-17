import { Router } from "express";
import { vacancyController } from "./vacancy.controller.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { vacancySchema } from "./vacancy.validator.js";

export const vacancyRouter = Router();

vacancyRouter.get("/", asyncHandler(vacancyController.list));
vacancyRouter.get("/:id", asyncHandler(vacancyController.getById));
vacancyRouter.post(
  "/",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  validate(vacancySchema),
  asyncHandler(vacancyController.create)
);
vacancyRouter.patch(
  "/:id",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  validate(vacancySchema.partial()),
  asyncHandler(vacancyController.update)
);
vacancyRouter.delete("/:id", requireAuth, asyncHandler(vacancyController.archive));
vacancyRouter.get("/:id/applications", requireAuth, asyncHandler(vacancyController.getApplications));
vacancyRouter.post("/:id/apply", requireAuth, asyncHandler(vacancyController.apply));
