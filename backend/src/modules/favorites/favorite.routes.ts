import { Router } from "express";
import { favoriteController } from "./favorite.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";

export const favoriteRouter = Router();

favoriteRouter.get("/", requireAuth, asyncHandler(favoriteController.list));
favoriteRouter.post("/:vacancyId", requireAuth, asyncHandler(favoriteController.add));
favoriteRouter.delete("/:vacancyId", requireAuth, asyncHandler(favoriteController.remove));
