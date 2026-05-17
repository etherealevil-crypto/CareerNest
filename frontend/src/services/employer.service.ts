import { api } from "./api";
import { authService } from "./auth.service";
import type { Company, User, Vacancy } from "../types";

type CompanyWithVacancies = Company & {
  vacancies?: Vacancy[];
};

export const employerService = {
  async account() {
    return authService.me();
  },

  async company(companyId: string) {
    const { data } = await api.get<CompanyWithVacancies>(`/companies/${companyId}`);
    return data;
  },

  async createCompany(payload: {
    name: string;
    description: string;
    website?: string;
    city?: string;
    size?: string;
    logoUrl?: string;
  }) {
    const { data } = await api.post<Company>("/companies", payload);
    return data;
  },

  async updateCompany(
    companyId: string,
    payload: {
      name?: string;
      description?: string;
      website?: string;
      city?: string;
      size?: string;
      logoUrl?: string;
    }
  ) {
    const { data } = await api.patch<Company>(`/companies/${companyId}`, payload);
    return data;
  },

  async createVacancy(payload: {
    companyId: string;
    title: string;
    description: string;
    salaryFrom?: number;
    salaryTo?: number;
    city?: string;
    employmentType: "FULL_TIME" | "PART_TIME" | "HYBRID" | "REMOTE" | "INTERNSHIP";
    experienceLevel?: string;
    skills: string[];
    isRemote: boolean;
    isInternship: boolean;
  }) {
    const { data } = await api.post<Vacancy>("/vacancies", payload);
    return data;
  }
};
