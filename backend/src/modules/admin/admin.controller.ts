import type { Request, Response } from "express";
import type { VacancyStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { sanitizeUser, sanitizeUsers } from "../../utils/sanitize-user.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";

export const adminController = {
  async users(_req: Request, res: Response) {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" }
    });

    res.json(sanitizeUsers(users));
  },

  async changeRole(req: AuthenticatedRequest, res: Response) {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        role: req.body.role
      }
    });

    await prisma.adminLog.create({
      data: {
        adminId: req.user!.id,
        action: "CHANGE_ROLE",
        entityType: "user",
        entityId: user.id,
        metadata: {
          role: user.role
        }
      }
    });

    res.json(sanitizeUser(user));
  },

  async moderationQueue(_req: Request, res: Response) {
    const vacancies = await prisma.vacancy.findMany({
      where: {
        status: "PENDING_REVIEW"
      },
      include: {
        company: true,
        internship: true
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(vacancies);
  },

  async moderateVacancy(req: AuthenticatedRequest, res: Response) {
    const nextStatus = req.body.status as VacancyStatus | undefined;

    if (!nextStatus || !["PUBLISHED", "ARCHIVED", "PENDING_REVIEW"].includes(nextStatus)) {
      throw new ApiError(400, "Invalid moderation status");
    }

    const vacancy = await prisma.vacancy.update({
      where: { id: req.params.id },
      data: {
        status: nextStatus
      },
      include: {
        company: true,
        internship: true
      }
    });

    await prisma.adminLog.create({
      data: {
        adminId: req.user!.id,
        action: "MODERATE_VACANCY",
        entityType: "vacancy",
        entityId: vacancy.id,
        metadata: {
          status: nextStatus,
          title: vacancy.title
        }
      }
    });

    res.json(vacancy);
  },

  async stats(_req: Request, res: Response) {
    const [users, companies, vacancies, applications, favorites] = await Promise.all([
      prisma.user.count(),
      prisma.company.count(),
      prisma.vacancy.count(),
      prisma.application.count(),
      prisma.favorite.count()
    ]);

    res.json({
      totals: {
        users,
        companies,
        vacancies,
        applications,
        favorites
      }
    });
  },

  async logs(_req: Request, res: Response) {
    const logs = await prisma.adminLog.findMany({
      include: {
        admin: true
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(logs.map((log) => ({ ...log, admin: sanitizeUser(log.admin) })));
  }
};
