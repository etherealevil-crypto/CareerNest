import type { Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";

export const favoriteController = {
  async list(req: AuthenticatedRequest, res: Response) {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.id },
      include: {
        vacancy: {
          include: {
            company: true,
            internship: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(favorites);
  },

  async add(req: AuthenticatedRequest, res: Response) {
    const favorite = await prisma.favorite.upsert({
      where: {
        userId_vacancyId: {
          userId: req.user!.id,
          vacancyId: req.params.vacancyId
        }
      },
      update: {},
      create: {
        userId: req.user!.id,
        vacancyId: req.params.vacancyId
      }
    });

    res.status(201).json(favorite);
  },

  async remove(req: AuthenticatedRequest, res: Response) {
    await prisma.favorite.delete({
      where: {
        userId_vacancyId: {
          userId: req.user!.id,
          vacancyId: req.params.vacancyId
        }
      }
    });

    res.json({ message: "Favorite removed successfully" });
  }
};
