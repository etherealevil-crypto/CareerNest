import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";

export const internshipController = {
  async list(_req: Request, res: Response) {
    const items = await prisma.internship.findMany({
      include: {
        vacancy: {
          include: {
            company: true
          }
        }
      },
      orderBy: {
        vacancy: {
          createdAt: "desc"
        }
      }
    });

    res.json(items);
  },

  async getById(req: Request, res: Response) {
    const internship = await prisma.internship.findUnique({
      where: { id: req.params.id },
      include: {
        vacancy: {
          include: {
            company: true
          }
        }
      }
    });

    if (!internship) {
      throw new ApiError(404, "Internship not found");
    }

    res.json(internship);
  },

  async create(req: AuthenticatedRequest, res: Response) {
    const vacancy = await prisma.vacancy.findUnique({
      where: { id: req.body.vacancyId },
      include: {
        company: true,
        internship: true
      }
    });

    if (!vacancy) {
      throw new ApiError(404, "Vacancy not found");
    }

    if (vacancy.company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot add internship details to this vacancy");
    }

    if (vacancy.internship) {
      throw new ApiError(409, "Internship details already exist");
    }

    const internship = await prisma.internship.create({
      data: {
        vacancyId: req.body.vacancyId,
        isPaid: req.body.isPaid ?? false,
        durationMonths: req.body.durationMonths,
        schedule: req.body.schedule,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        mentorSupport: req.body.mentorSupport ?? true
      }
    });

    res.status(201).json(internship);
  },

  async update(req: AuthenticatedRequest, res: Response) {
    const internship = await prisma.internship.findUnique({
      where: { id: req.params.id },
      include: {
        vacancy: {
          include: {
            company: true
          }
        }
      }
    });

    if (!internship) {
      throw new ApiError(404, "Internship not found");
    }

    if (internship.vacancy.company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot edit this internship");
    }

    const updated = await prisma.internship.update({
      where: { id: req.params.id },
      data: {
        isPaid: req.body.isPaid,
        durationMonths: req.body.durationMonths,
        schedule: req.body.schedule,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        mentorSupport: req.body.mentorSupport
      }
    });

    res.json(updated);
  }
};
