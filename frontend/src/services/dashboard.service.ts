import { api } from "./api";
import { demoApplications, demoUser, demoVacancies } from "../data/demo";

export const dashboardService = {
  async userProfile() {
    try {
      const { data } = await api.get("/users/me");
      return data;
    } catch {
      return {
        ...demoUser,
        applications: demoApplications
      };
    }
  },

  async favorites() {
    try {
      const { data } = await api.get("/favorites");
      return data;
    } catch {
      return demoUser.favorites || [];
    }
  },

  async adminStats() {
    try {
      const { data } = await api.get("/admin/stats");
      return data;
    } catch {
      return {
        totals: {
          users: 1240,
          companies: 84,
          vacancies: 267,
          applications: 1940,
          favorites: 732
        }
      };
    }
  },

  async moderationQueue() {
    try {
      const { data } = await api.get("/admin/vacancies/moderation");
      return data;
    } catch {
      return demoVacancies;
    }
  },

  async adminUsers() {
    const { data } = await api.get("/admin/users");
    return data;
  },

  async moderateVacancy(id: string, status: "PUBLISHED" | "ARCHIVED" | "PENDING_REVIEW") {
    const { data } = await api.patch(`/admin/vacancies/${id}/moderate`, { status });
    return data;
  },

  async updateProfile(payload: {
    fullName?: string;
    headline?: string;
    country?: string;
    city?: string;
    phoneCountryCode?: string;
    phone?: string;
    bio?: string;
    skills?: string[];
  }) {
    const { data } = await api.patch("/users/me", payload);
    return data;
  }
};
