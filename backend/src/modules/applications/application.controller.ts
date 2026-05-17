import type { Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";

export const applicationController = {
  async myHistory(req: AuthenticatedRequest, res: Response) {
    const items = await prisma.application.findMany({
      where: { userId: req.user!.id },
      include: {
        vacancy: {
          include: {
            company: true,
            internship: true
          }
        },
        resume: true
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(items);
  },

  async updateStatus(req: AuthenticatedRequest, res: Response) {
    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        vacancy: {
          include: {
            company: true
          }
        },
        user: true
      }
    });

    if (!application) {
      throw new ApiError(404, "Application not found");
    }

    if (application.vacancy.company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot update this application");
    }

    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: {
        status: req.body.status
      }
    });

    res.json(updated);
  }
};
