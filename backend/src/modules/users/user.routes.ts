import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { userController } from "./user.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { passwordSchema, profileSchema } from "./user.validator.js";

export const userRouter = Router();

userRouter.get("/me", requireAuth, asyncHandler(userController.getMe));
userRouter.patch("/me", requireAuth, validate(profileSchema), asyncHandler(userController.updateMe));
userRouter.patch(
  "/me/password",
  requireAuth,
  validate(passwordSchema),
  asyncHandler(userController.updatePassword)
);
