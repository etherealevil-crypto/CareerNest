import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";

export const companyController = {
  async create(req: AuthenticatedRequest, res: Response) {
    const company = await prisma.company.create({
      data: {
        ...req.body,
        ownerId: req.user!.id
      }
    });

    res.status(201).json(company);
  },

  async getById(req: Request, res: Response) {
    const company = await prisma.company.findUnique({
      where: { id: req.params.id },
      include: {
        vacancies: {
          include: {
            internship: true
          }
        }
      }
    });

    if (!company) {
      throw new ApiError(404, "Company not found");
    }

    res.json(company);
  },

  async update(req: AuthenticatedRequest, res: Response) {
    const company = await prisma.company.findUnique({
      where: { id: req.params.id }
    });

    if (!company) {
      throw new ApiError(404, "Company not found");
    }

    if (company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot edit this company");
    }

    const updated = await prisma.company.update({
      where: { id: req.params.id },
      data: req.body
    });

    res.json(updated);
  },

  async uploadLogo(req: AuthenticatedRequest, res: Response) {
    const filePath = req.file ? `/uploads/${req.file.filename}` : "";

    const company = await prisma.company.update({
      where: { id: req.params.id },
      data: {
        logoUrl: filePath
      }
    });

    res.json(company);
  }
};
