import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { authService } from "./auth.service.js";
import { signToken } from "../../utils/jwt.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { sanitizeUser } from "../../utils/sanitize-user.js";

export const authController = {
  async register(req: Request, res: Response) {
    const data = await authService.register(req.body);
    res.status(201).json(data);
  },

  async login(req: Request, res: Response) {
    const data = await authService.login(req.body);
    res.json(data);
  },

  async refresh(req: AuthenticatedRequest, res: Response) {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = signToken(currentUser);
    return res.json({ token });
  },

  async me(req: AuthenticatedRequest, res: Response) {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      include: {
        resumes: true,
        companies: true
      }
    });

    return res.json(sanitizeUser(user));
  },

  async logout(_req: Request, res: Response) {
    res.json({ message: "Logged out successfully" });
  }
};
