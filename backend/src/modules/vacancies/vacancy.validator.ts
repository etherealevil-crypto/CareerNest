import { z } from "zod";

export const vacancySchema = z.object({
  companyId: z.string().min(1),
  title: z.string().min(2),
  description: z.string().min(30),
  salaryFrom: z.number().int().nonnegative().optional(),
  salaryTo: z.number().int().nonnegative().optional(),
  city: z.string().optional(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "HYBRID", "REMOTE", "INTERNSHIP"]),
  experienceLevel: z.string().optional(),
  skills: z.array(z.string()).default([]),
  isRemote: z.boolean().default(false),
  isInternship: z.boolean().default(false),
  internship: z
    .object({
      isPaid: z.boolean().default(false),
      durationMonths: z.number().int().positive().optional(),
      schedule: z.string().optional(),
      startDate: z.string().optional(),
      mentorSupport: z.boolean().default(true)
    })
    .optional()
});
