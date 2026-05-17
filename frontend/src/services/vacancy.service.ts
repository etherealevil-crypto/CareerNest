import { api } from "./api";
import { demoVacancies } from "../data/demo";
import type { Vacancy } from "../types";

type VacancyListResponse = {
  items: Vacancy[];
  meta: {
    page: number;
    limit: number;
    total: number;
    pageCount: number;
  };
};

export const vacancyService = {
  async list(params?: Record<string, string | number | boolean | undefined>) {
    try {
      const { data } = await api.get<VacancyListResponse>("/vacancies", { params });
      return data;
    } catch {
      // Demo fallback keeps the interface usable even before the backend is deployed.
      return {
        items: demoVacancies,
        meta: {
          page: 1,
          limit: demoVacancies.length,
          total: demoVacancies.length,
          pageCount: 1
        }
      };
    }
  },

  async getById(id: string) {
    try {
      const { data } = await api.get<Vacancy>(`/vacancies/${id}`);
      return data;
    } catch {
      try {
        const { data } = await api.get<VacancyListResponse>("/vacancies");
        return data.items.find((vacancy) => vacancy.id === id) || data.items[0];
      } catch {
        return demoVacancies.find((vacancy) => vacancy.id === id) || demoVacancies[0];
      }
    }
  },

  async suggestions(query: string) {
    try {
      const { data } = await api.get<{ id: string; label: string }[]>("/search/suggestions", {
        params: { q: query }
      });
      return data;
    } catch {
      return demoVacancies
        .filter((vacancy) => vacancy.title.toLowerCase().includes(query.toLowerCase()))
        .map((vacancy) => ({ id: vacancy.id, label: vacancy.title }));
    }
  },

  async apply(id: string, payload: { coverLetter?: string; resumeId?: string }) {
    const { data } = await api.post(`/vacancies/${id}/apply`, payload);
    return data;
  }
};
