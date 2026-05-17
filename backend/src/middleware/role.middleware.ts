import type { NextFunction, Response } from "express";
import type { Role } from "@prisma/client";
import { ApiError } from "../utils/api-error.js";
import type { AuthenticatedRequest } from "../types/auth.js";

export const requireRole =
  (...roles: Role[]) =>
  (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have enough permissions"));
    }

    next();
  };
