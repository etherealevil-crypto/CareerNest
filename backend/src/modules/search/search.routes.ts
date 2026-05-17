import { Router } from "express";
import { searchController } from "./search.controller.js";
import { asyncHandler } from "../../middleware/async-handler.js";

export const searchRouter = Router();

searchRouter.get("/suggestions", asyncHandler(searchController.suggestions));
