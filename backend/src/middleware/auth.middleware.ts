import type { NextFunction, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { verifyToken } from "../utils/jwt.js";
import type { AuthenticatedRequest } from "../types/auth.js";

export const requireAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authentication token is missing"));
  }

  try {
    const payload = verifyToken(authHeader.replace("Bearer ", ""));
    const currentUser = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        role: true
      }
    });

    if (!currentUser) {
      return next(new ApiError(401, "Authentication token is invalid"));
    }

    req.user = currentUser;
    next();
  } catch {
    next(new ApiError(401, "Authentication token is invalid"));
  }
};
