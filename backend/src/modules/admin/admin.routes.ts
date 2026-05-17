import { Router } from "express";
import { adminController } from "./admin.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requireRole } from "../../middleware/role.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole("ADMIN"));
adminRouter.get("/users", asyncHandler(adminController.users));
adminRouter.patch("/users/:id/role", asyncHandler(adminController.changeRole));
adminRouter.get("/vacancies/moderation", asyncHandler(adminController.moderationQueue));
adminRouter.patch("/vacancies/:id/moderate", asyncHandler(adminController.moderateVacancy));
adminRouter.get("/stats", asyncHandler(adminController.stats));
adminRouter.get("/logs", asyncHandler(adminController.logs));
