import { Router } from "express";
import { companyController } from "./company.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { validate } from "../../middleware/validate.middleware.js";
import { companySchema } from "./company.validator.js";
import { upload } from "../../middleware/upload.middleware.js";

export const companyRouter = Router();

companyRouter.post(
  "/",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  validate(companySchema),
  asyncHandler(companyController.create)
);
companyRouter.get("/:id", asyncHandler(companyController.getById));
companyRouter.patch(
  "/:id",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  validate(companySchema.partial()),
  asyncHandler(companyController.update)
);
companyRouter.post(
  "/:id/logo",
  requireAuth,
  requireRole("EMPLOYER", "ADMIN"),
  upload.single("logo"),
  asyncHandler(companyController.uploadLogo)
);
