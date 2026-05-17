import { api } from "./api";
import type { User } from "../types";

type AuthResponse = {
  token: string;
  user: User;
};

export const authService = {
  async login(payload: { email: string; password: string }) {
    const { data } = await api.post<AuthResponse>("/auth/login", payload);
    return data;
  },

  async register(payload: { fullName: string; email: string; password: string; role?: string }) {
    const { data } = await api.post<AuthResponse>("/auth/register", payload);
    return data;
  },

  async me() {
    const { data } = await api.get<User>("/auth/me");
    return data;
  }
};
