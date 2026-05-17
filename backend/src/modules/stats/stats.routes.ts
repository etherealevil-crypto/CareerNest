import { Router } from "express";
import { asyncHandler } from "../../middleware/async-handler.js";
import { statsController } from "./stats.controller.js";

export const statsRouter = Router();

statsRouter.get("/dashboard", asyncHandler(statsController.dashboard));
