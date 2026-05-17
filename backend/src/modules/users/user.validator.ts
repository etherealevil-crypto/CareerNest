import { z } from "zod";

const fullNamePattern = /^[A-Za-zА-Яа-яЁё]+(?:[ '-][A-Za-zА-Яа-яЁё]+)+$/u;
const phoneCountryCodePattern = /^\+\d{1,4}$/;

const phoneSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) {
      return true;
    }

    const digits = value.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }, "Укажите реальный номер телефона");

export const profileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(5, "Введите имя и фамилию")
      .regex(fullNamePattern, "Укажите реальное имя и фамилию без цифр")
      .optional(),
    headline: z.string().trim().max(120).optional(),
    bio: z.string().trim().max(800).optional(),
    country: z.string().trim().min(2).max(120).optional(),
    city: z.string().trim().min(2).max(120).optional(),
    phoneCountryCode: z
      .string()
      .trim()
      .regex(phoneCountryCodePattern, "Укажите код страны в формате +7")
      .optional(),
    phone: phoneSchema.optional(),
    avatarUrl: z.string().url().optional().or(z.literal("")),
    skills: z.array(z.string().trim().min(2).max(40)).optional(),
    theme: z.enum(["light", "dark"]).optional()
  })
  .refine(
    (data) => {
      if (data.phone && !data.phoneCountryCode) {
        return false;
      }

      return true;
    },
    {
      message: "Выберите код страны для номера телефона",
      path: ["phoneCountryCode"]
    }
  );

export const passwordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6)
});
