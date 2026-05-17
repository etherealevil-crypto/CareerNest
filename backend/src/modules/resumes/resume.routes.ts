import { Router } from "express";
import { resumeController } from "./resume.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { upload } from "../../middleware/upload.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";

export const resumeRouter = Router();

resumeRouter.post("/", requireAuth, upload.single("resume"), asyncHandler(resumeController.create));
resumeRouter.get("/me", requireAuth, asyncHandler(resumeController.listMine));
resumeRouter.delete("/:id", requireAuth, asyncHandler(resumeController.remove));
