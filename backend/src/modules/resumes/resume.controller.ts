import type { Response } from "express";
import { prisma } from "../../lib/prisma.js";
import type { AuthenticatedRequest } from "../../types/auth.js";
import { ApiError } from "../../utils/api-error.js";

export const resumeController = {
  async create(req: AuthenticatedRequest, res: Response) {
    const resume = await prisma.resume.create({
      data: {
        userId: req.user!.id,
        title: req.body.title || req.file?.originalname || "Resume",
        fileUrl: req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl,
        summary: req.body.summary,
        isPrimary: req.body.isPrimary === "true" || req.body.isPrimary === true
      }
    });

    res.status(201).json(resume);
  },

  async listMine(req: AuthenticatedRequest, res: Response) {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" }
    });

    res.json(resumes);
  },

  async remove(req: AuthenticatedRequest, res: Response) {
    const resume = await prisma.resume.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id
      }
    });

    if (!resume) {
      throw new ApiError(404, "Resume not found");
    }

    await prisma.resume.delete({
      where: { id: req.params.id }
    });

    res.json({ message: "Resume deleted successfully" });
  }
};
