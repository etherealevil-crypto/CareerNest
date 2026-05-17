import bcrypt from "bcryptjs";
import type { Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";
import { sanitizeUser } from "../../utils/sanitize-user.js";

export const userController = {
  async getMe(req: AuthenticatedRequest, res: Response) {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        resumes: true,
        applications: {
          include: {
            vacancy: {
              include: {
                company: true
              }
            }
          }
        },
        favorites: {
          include: {
            vacancy: {
              include: {
                company: true,
                internship: true
              }
            }
          }
        }
      }
    });

    res.json(sanitizeUser(user));
  },

  async updateMe(req: AuthenticatedRequest, res: Response) {
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: req.body
    });

    res.json(sanitizeUser(user));
  },

  async updatePassword(req: AuthenticatedRequest, res: Response) {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id }
    });

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const isValid = await bcrypt.compare(req.body.currentPassword, user.passwordHash);

    if (!isValid) {
      throw new ApiError(400, "Current password is incorrect");
    }

    const passwordHash = await bcrypt.hash(req.body.newPassword, 10);

    await prisma.user.update({
      where: { id: req.user!.id },
      data: { passwordHash }
    });

    res.json({ message: "Password updated successfully" });
  }
};
