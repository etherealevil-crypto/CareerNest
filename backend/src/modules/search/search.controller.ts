import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

export const searchController = {
  async suggestions(req: Request, res: Response) {
    const query = String(req.query.q || "").trim();

    if (!query) {
      return res.json([]);
    }

    const vacancies = await prisma.vacancy.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { skills: { has: query } }
        ]
      },
      take: 6,
      select: {
        id: true,
        title: true,
        skills: true
      }
    });

    return res.json(
      vacancies.map((vacancy) => ({
        id: vacancy.id,
        label: vacancy.title,
        skills: vacancy.skills
      }))
    );
  }
};
