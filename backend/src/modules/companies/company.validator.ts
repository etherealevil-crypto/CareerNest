import { z } from "zod";

export const companySchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  website: z.string().url().optional().or(z.literal("")),
  city: z.string().optional(),
  size: z.string().optional(),
  logoUrl: z.string().url().optional().or(z.literal(""))
});
