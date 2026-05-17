import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { getPagination } from "../../utils/pagination.js";
import { ApiError } from "../../utils/api-error.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { emailService } from "../../services/email.service.js";
import { sanitizeUser } from "../../utils/sanitize-user.js";

export const vacancyController = {
  async list(req: Request, res: Response) {
    const { page, limit, skip } = getPagination(
      Number(req.query.page),
      Number(req.query.limit)
    );
    const {
      search,
      city,
      employmentType,
      internship,
      minSalary,
      maxSalary,
      skills
    } = req.query;

    const where: Prisma.VacancyWhereInput = {
      status: "PUBLISHED"
    };

    // Query params are combined into one Prisma filter so the UI can search live.
    if (typeof search === "string" && search.trim()) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        {
          company: {
            name: { contains: search, mode: "insensitive" }
          }
        }
      ];
    }

    if (typeof city === "string" && city) {
      where.city = { contains: city, mode: "insensitive" };
    }

    if (typeof employmentType === "string" && employmentType) {
      where.employmentType = employmentType as Prisma.EmploymentType;
    }

    if (internship === "true") {
      where.internship = { isNot: null };
    }

    if (minSalary || maxSalary) {
      where.AND = [
        minSalary ? { salaryTo: { gte: Number(minSalary) } } : {},
        maxSalary ? { salaryFrom: { lte: Number(maxSalary) } } : {}
      ];
    }

    if (typeof skills === "string" && skills.trim()) {
      where.skills = { hasSome: skills.split(",").map((skill) => skill.trim()) };
    }

    const [items, total] = await Promise.all([
      prisma.vacancy.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          company: true,
          internship: true,
          _count: {
            select: { applications: true, favorites: true }
          }
        }
      }),
      prisma.vacancy.count({ where })
    ]);

    res.json({
      items,
      meta: {
        page,
        limit,
        total,
        pageCount: Math.ceil(total / limit)
      }
    });
  },

  async getById(req: Request, res: Response) {
    const vacancy = await prisma.vacancy.findUnique({
      where: { id: req.params.id },
      include: {
        company: true,
        internship: true,
        applications: {
          include: {
            user: true,
            resume: true
          }
        }
      }
    });

    if (!vacancy) {
      throw new ApiError(404, "Vacancy not found");
    }

    res.json({
      ...vacancy,
      applications: vacancy.applications.map((application) => ({
        ...application,
        user: sanitizeUser(application.user)
      }))
    });
  },

  async create(req: AuthenticatedRequest, res: Response) {
    const company = await prisma.company.findUnique({
      where: { id: req.body.companyId }
    });

    if (!company) {
      throw new ApiError(404, "Company not found");
    }

    if (company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot post vacancies for this company");
    }

    const vacancy = await prisma.vacancy.create({
      data: {
        companyId: req.body.companyId,
        title: req.body.title,
        description: req.body.description,
        salaryFrom: req.body.salaryFrom,
        salaryTo: req.body.salaryTo,
        city: req.body.city,
        employmentType: req.body.employmentType,
        experienceLevel: req.body.experienceLevel,
        skills: req.body.skills,
        isRemote: req.body.isRemote,
        status: "PENDING_REVIEW",
        internship:
          // Internship details are stored in a dedicated table to keep the core vacancy model clean.
          req.body.isInternship || req.body.employmentType === "INTERNSHIP"
            ? {
                create: {
                  isPaid: req.body.internship?.isPaid ?? false,
                  durationMonths: req.body.internship?.durationMonths,
                  schedule: req.body.internship?.schedule,
                  startDate: req.body.internship?.startDate
                    ? new Date(req.body.internship.startDate)
                    : undefined,
                  mentorSupport: req.body.internship?.mentorSupport ?? true
                }
              }
            : undefined
      },
      include: {
        internship: true
      }
    });

    res.status(201).json(vacancy);
  },

  async update(req: AuthenticatedRequest, res: Response) {
    const vacancy = await prisma.vacancy.findUnique({
      where: { id: req.params.id },
      include: { company: true, internship: true }
    });

    if (!vacancy) {
      throw new ApiError(404, "Vacancy not found");
    }

    if (vacancy.company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot edit this vacancy");
    }

    const updated = await prisma.vacancy.update({
      where: { id: req.params.id },
      data: {
        title: req.body.title,
        description: req.body.description,
        salaryFrom: req.body.salaryFrom,
        salaryTo: req.body.salaryTo,
        city: req.body.city,
        employmentType: req.body.employmentType,
        experienceLevel: req.body.experienceLevel,
        skills: req.body.skills,
        isRemote: req.body.isRemote,
        status: req.user!.role === "ADMIN" ? req.body.status ?? vacancy.status : "PENDING_REVIEW"
      },
      include: {
        internship: true,
        company: true
      }
    });

    res.json(updated);
  },

  async archive(req: AuthenticatedRequest, res: Response) {
    const vacancy = await prisma.vacancy.findUnique({
      where: { id: req.params.id },
      include: { company: true }
    });

    if (!vacancy) {
      throw new ApiError(404, "Vacancy not found");
    }

    if (vacancy.company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot archive this vacancy");
    }

    await prisma.vacancy.update({
      where: { id: req.params.id },
      data: { status: "ARCHIVED" }
    });

    res.json({ message: "Vacancy archived successfully" });
  },

  async getApplications(req: AuthenticatedRequest, res: Response) {
    const vacancy = await prisma.vacancy.findUnique({
      where: { id: req.params.id },
      include: {
        company: true
      }
    });

    if (!vacancy) {
      throw new ApiError(404, "Vacancy not found");
    }

    if (vacancy.company.ownerId !== req.user!.id && req.user!.role !== "ADMIN") {
      throw new ApiError(403, "You cannot view applications for this vacancy");
    }

    const applications = await prisma.application.findMany({
      where: {
        vacancyId: req.params.id
      },
      include: {
        user: true,
        resume: true
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(
      applications.map((application) => ({
        ...application,
        user: sanitizeUser(application.user)
      }))
    );
  },

  async apply(req: AuthenticatedRequest, res: Response) {
    const vacancy = await prisma.vacancy.findUnique({
      where: { id: req.params.id },
      include: { company: { include: { owner: true } } }
    });

    if (!vacancy || vacancy.status !== "PUBLISHED") {
      throw new ApiError(404, "Vacancy not found");
    }

    const existingApplication = await prisma.application.findUnique({
      where: {
        userId_vacancyId: {
          userId: req.user!.id,
          vacancyId: req.params.id
        }
      }
    });

    if (existingApplication) {
      throw new ApiError(409, "You have already applied to this vacancy");
    }

    const application = await prisma.application.create({
      data: {
        vacancyId: req.params.id,
        userId: req.user!.id,
        resumeId: req.body.resumeId,
        coverLetter: req.body.coverLetter
      }
    });

    await emailService.send(
      vacancy.company.owner.email,
      "New application in CareerNest",
      `A candidate applied to ${vacancy.title}.`
    );

    res.status(201).json(application);
  }
};
