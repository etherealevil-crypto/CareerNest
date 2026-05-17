import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

export const statsController = {
  async dashboard(_req: Request, res: Response) {
    const [vacancies, internships, companies, applications] = await Promise.all([
      prisma.vacancy.count({ where: { status: "PUBLISHED" } }),
      prisma.internship.count(),
      prisma.company.count(),
      prisma.application.count()
    ]);

    res.json({
      hero: {
        vacancies,
        internships,
        companies,
        applications
      }
    });
  }
};
