import { z } from "zod";

const fullNamePattern = /^[A-Za-zА-Яа-яЁё]+(?:[ '-][A-Za-zА-Яа-яЁё]+)+$/u;

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(5, "Введите имя и фамилию")
    .regex(fullNamePattern, "Укажите реальное имя и фамилию без цифр"),
  email: z.string().trim().email("Введите корректный email"),
  password: z.string().min(6, "Пароль должен быть не короче 6 символов"),
  role: z.enum(["USER", "EMPLOYER"]).optional()
});

export const loginSchema = z.object({
  email: z.string().trim().email("Введите корректный email"),
  password: z.string().min(6, "Пароль должен быть не короче 6 символов")
});
