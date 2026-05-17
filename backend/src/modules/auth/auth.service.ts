import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { ApiError } from "../../utils/api-error.js";
import { signToken } from "../../utils/jwt.js";
import { sanitizeUser } from "../../utils/sanitize-user.js";

export const authService = {
  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    role?: "USER" | "EMPLOYER";
  }) {
    const existingUser = await prisma.user.findUnique({ where: { email: payload.email } });

    if (existingUser) {
      throw new ApiError(409, "User with this email already exists");
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await prisma.user.create({
      data: {
        fullName: payload.fullName,
        email: payload.email,
        passwordHash,
        role: payload.role || "USER",
        skills: []
      }
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return { token, user: sanitizeUser(user) };
  },

  async login(payload: { email: string; password: string }) {
    const user = await prisma.user.findUnique({ where: { email: payload.email } });

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(payload.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    return { token, user: sanitizeUser(user) };
  }
};
