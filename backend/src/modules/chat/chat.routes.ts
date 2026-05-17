import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { chatController } from "./chat.controller.js";

export const chatRouter = Router();

chatRouter.use(requireAuth);
chatRouter.get("/contacts", asyncHandler(chatController.contacts));
chatRouter.get("/threads/:contactId", asyncHandler(chatController.thread));
chatRouter.post("/threads/:contactId", asyncHandler(chatController.send));
