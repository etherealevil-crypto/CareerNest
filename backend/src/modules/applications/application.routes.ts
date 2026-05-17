import { Router } from "express";
import { applicationController } from "./application.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";

export const applicationRouter = Router();

applicationRouter.get("/me", requireAuth, asyncHandler(applicationController.myHistory));
applicationRouter.patch("/:id/status", requireAuth, asyncHandler(applicationController.updateStatus));
