import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { DashboardChart } from "../components/DashboardChart";
import { StatCard } from "../components/StatCard";
import { SupportChatPanel } from "../components/SupportChatPanel";
import { employerService } from "../services/employer.service";
import type { Company, Vacancy } from "../types";
import { formatDate, formatEmploymentType, formatMoney } from "../utils/format";

type CompanyWithVacancies = Company & {
  vacancies?: Vacancy[];
};

const employmentOptions = [
  { value: "FULL_TIME", label: "Полная занятость" },
  { value: "PART_TIME", label: "Частичная занятость" },
  { value: "HYBRID", label: "Гибрид" },
  { value: "REMOTE", label: "Удаленно" },
  { value: "INTERNSHIP", label: "Стажировка" }
] as const;

const vacancyStatusLabels: Record<string, string> = {
  PENDING_REVIEW: "На модерации",
  PUBLISHED: "Опубликована",
  ARCHIVED: "Отклонена или скрыта",
  DRAFT: "Черновик"
};

export const EmployerDashboardPage = () => {
  const [company, setCompany] = useState<CompanyWithVacancies | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingCompany, setIsSavingCompany] = useState(false);
  const [isSubmittingVacancy, setIsSubmittingVacancy] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    name: "",
    description: "",
    website: "",
    city: "",
    size: ""
  });
  const [vacancyForm, setVacancyForm] = useState({
    title: "",
    description: "",
    salaryFrom: "",
    salaryTo: "",
    city: "",
    employmentType: "FULL_TIME" as
      | "FULL_TIME"
      | "PART_TIME"
      | "HYBRID"
      | "REMOTE"
      | "INTERNSHIP",
    experienceLevel: "",
    skills: "",
    isRemote: false
  });

  const publishedCount = useMemo(
    () => company?.vacancies?.filter((item) => item.status === "PUBLISHED").length || 0,
    [company]
  );

  const pendingCount = useMemo(
    () => company?.vacancies?.filter((item) => item.status === "PENDING_REVIEW").length || 0,
    [company]
  );

  useEffect(() => {
    const load = async () => {
      try {
        const account = await employerService.account();
        const firstCompany = account.companies?.[0];

        if (firstCompany?.id) {
          const companyDetails = await employerService.company(firstCompany.id);
          setCompany(companyDetails);
          setCompanyForm({
            name: companyDetails.name || "",
            description: companyDetails.description || "",
            website: companyDetails.website || "",
            city: companyDetails.city || "",
            size: companyDetails.size || ""
          });
        }
      } catch (error) {
        const message = axios.isAxiosError(error)
          ? error.response?.data?.message || "Не удалось загрузить кабинет работодателя"
          : "Не удалось загрузить кабинет работодателя";
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const saveCompany = async () => {
    if (!companyForm.name.trim() || !companyForm.description.trim()) {
      toast.error("Заполни название и описание компании");
      return;
    }

    setIsSavingCompany(true);

    try {
      const payload = {
        name: companyForm.name.trim(),
        description: companyForm.description.trim(),
        website: companyForm.website.trim(),
        city: companyForm.city.trim(),
        size: companyForm.size.trim()
      };

      const saved = company?.id
        ? await employerService.updateCompany(company.id, payload)
        : await employerService.createCompany(payload);

      const companyDetails = await employerService.company(saved.id);
      setCompany(companyDetails);
      toast.success(company?.id ? "Профиль компании обновлен" : "Компания создана");
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Не удалось сохранить компанию"
        : "Не удалось сохранить компанию";
      toast.error(message);
    } finally {
      setIsSavingCompany(false);
    }
  };

  const submitVacancy = async () => {
    if (!company?.id) {
      toast.error("Сначала создай компанию");
      return;
    }

    if (!vacancyForm.title.trim() || vacancyForm.description.trim().length < 30) {
      toast.error("Заполни название и подробное описание вакансии");
      return;
    }

    setIsSubmittingVacancy(true);

    try {
      await employerService.createVacancy({
        companyId: company.id,
        title: vacancyForm.title.trim(),
        description: vacancyForm.description.trim(),
        salaryFrom: vacancyForm.salaryFrom ? Number(vacancyForm.salaryFrom) : undefined,
        salaryTo: vacancyForm.salaryTo ? Number(vacancyForm.salaryTo) : undefined,
        city: vacancyForm.city.trim(),
        employmentType: vacancyForm.employmentType,
        experienceLevel: vacancyForm.experienceLevel.trim(),
        skills: vacancyForm.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        isRemote: vacancyForm.isRemote,
        isInternship: vacancyForm.employmentType === "INTERNSHIP"
      });

      const refreshedCompany = await employerService.company(company.id);
      setCompany(refreshedCompany);
      setVacancyForm({
        title: "",
        description: "",
        salaryFrom: "",
        salaryTo: "",
        city: company.city || "",
        employmentType: "FULL_TIME",
        experienceLevel: "",
        skills: "",
        isRemote: false
      });
      toast.success("Вакансия отправлена на модерацию");
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Не удалось отправить вакансию"
        : "Не удалось отправить вакансию";
      toast.error(message);
    } finally {
      setIsSubmittingVacancy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="panel p-6">
        <div className="text-sm text-slate-500 dark:text-slate-300">
          Загружаем кабинет работодателя...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Компания" value={company ? 1 : 0} hint="готовность профиля работодателя" />
        <StatCard label="Опубликовано" value={publishedCount} hint="вакансии уже видны соискателям" />
        <StatCard label="На модерации" value={pendingCount} hint="ожидают решения администратора" />
      </div>

      <DashboardChart />

      <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-8">
          <div className="panel p-6">
            <div className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
              Профиль компании
            </div>
            <h2 className="mt-3 text-2xl font-bold text-ink dark:text-white">
              {company ? "Редактирование компании" : "Создай компанию"}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Без компании нельзя отправлять вакансии на модерацию. Заполни этот блок один раз,
              и дальше сможешь публиковать новые роли прямо из кабинета.
            </p>

            <div className="mt-6 grid gap-4">
              <input
                className="input"
                placeholder="Название компании"
                value={companyForm.name}
                onChange={(event) => setCompanyForm({ ...companyForm, name: event.target.value })}
              />
              <input
                className="input"
                placeholder="Город"
                value={companyForm.city}
                onChange={(event) => setCompanyForm({ ...companyForm, city: event.target.value })}
              />
              <input
                className="input"
                placeholder="Сайт компании"
                value={companyForm.website}
                onChange={(event) =>
                  setCompanyForm({ ...companyForm, website: event.target.value })
                }
              />
              <input
                className="input"
                placeholder="Размер команды, например 50-100"
                value={companyForm.size}
                onChange={(event) => setCompanyForm({ ...companyForm, size: event.target.value })}
              />
              <textarea
                className="input min-h-[160px]"
                placeholder="Описание компании"
                value={companyForm.description}
                onChange={(event) =>
                  setCompanyForm({ ...companyForm, description: event.target.value })
                }
              />
              <button
                type="button"
                className="button-primary w-fit"
                disabled={isSavingCompany}
                onClick={() => void saveCompany()}
              >
                {isSavingCompany ? "Сохраняем..." : company ? "Обновить компанию" : "Создать компанию"}
              </button>
            </div>
          </div>

          {company && (
            <div className="panel p-6">
              <div className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
                Статус
              </div>
              <h2 className="mt-3 text-2xl font-bold text-ink dark:text-white">
                {company.name}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {company.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
                <span>{company.city || "Город не указан"}</span>
                <span>•</span>
                <span>{company.website || "Сайт не указан"}</span>
                <span>•</span>
                <span>{company.size || "Размер не указан"}</span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="panel p-6">
            <div className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
              Новая вакансия
            </div>
            <h2 className="mt-3 text-2xl font-bold text-ink dark:text-white">
              Отправка на модерацию
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              После отправки вакансия попадет в админ-панель и будет ожидать одобрения.
            </p>

            <div className="mt-6 grid gap-4">
              <input
                className="input"
                placeholder="Название вакансии"
                value={vacancyForm.title}
                onChange={(event) => setVacancyForm({ ...vacancyForm, title: event.target.value })}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  className="input"
                  placeholder="Зарплата от"
                  inputMode="numeric"
                  value={vacancyForm.salaryFrom}
                  onChange={(event) =>
                    setVacancyForm({ ...vacancyForm, salaryFrom: event.target.value })
                  }
                />
                <input
                  className="input"
                  placeholder="Зарплата до"
                  inputMode="numeric"
                  value={vacancyForm.salaryTo}
                  onChange={(event) =>
                    setVacancyForm({ ...vacancyForm, salaryTo: event.target.value })
                  }
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  className="input"
                  placeholder="Город вакансии"
                  value={vacancyForm.city}
                  onChange={(event) => setVacancyForm({ ...vacancyForm, city: event.target.value })}
                />
                <select
                  className="input"
                  value={vacancyForm.employmentType}
                  onChange={(event) =>
                    setVacancyForm({
                      ...vacancyForm,
                      employmentType: event.target.value as
                        | "FULL_TIME"
                        | "PART_TIME"
                        | "HYBRID"
                        | "REMOTE"
                        | "INTERNSHIP"
                    })
                  }
                >
                  {employmentOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                className="input"
                placeholder="Уровень, например Junior / Middle / Senior"
                value={vacancyForm.experienceLevel}
                onChange={(event) =>
                  setVacancyForm({ ...vacancyForm, experienceLevel: event.target.value })
                }
              />

              <input
                className="input"
                placeholder="Навыки через запятую"
                value={vacancyForm.skills}
                onChange={(event) => setVacancyForm({ ...vacancyForm, skills: event.target.value })}
              />

              <textarea
                className="input min-h-[180px]"
                placeholder="Подробное описание вакансии"
                value={vacancyForm.description}
                onChange={(event) =>
                  setVacancyForm({ ...vacancyForm, description: event.target.value })
                }
              />

              <label className="flex items-center gap-3 rounded-2xl border border-pine/10 px-4 py-3 text-sm dark:border-white/10">
                <input
                  type="checkbox"
                  checked={vacancyForm.isRemote}
                  onChange={(event) =>
                    setVacancyForm({ ...vacancyForm, isRemote: event.target.checked })
                  }
                />
                Удаленный формат работы
              </label>

              <button
                type="button"
                className="button-primary w-fit"
                disabled={!company || isSubmittingVacancy}
                onClick={() => void submitVacancy()}
              >
                {isSubmittingVacancy ? "Отправляем..." : "Отправить на модерацию"}
              </button>
            </div>
          </div>

          <div className="panel p-6">
            <div className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
              Мои вакансии
            </div>
            <h2 className="mt-3 text-2xl font-bold text-ink dark:text-white">
              История публикаций
            </h2>
            <div className="mt-6 space-y-4">
              {company?.vacancies?.length ? (
                company.vacancies
                  .slice()
                  .sort((a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime())
                  .map((item) => (
                    <div
                      key={item.id}
                      className="rounded-3xl border border-pine/10 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <div className="font-semibold text-ink dark:text-white">{item.title}</div>
                          <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {formatEmploymentType(item.employmentType)} • {item.city || "Гибкая локация"}
                          </div>
                          <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            {formatMoney(item.salaryFrom, item.salaryTo)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="rounded-full border border-pine/10 px-3 py-1 text-xs font-semibold text-pine dark:border-white/10 dark:text-slate-200">
                            {vacancyStatusLabels[item.status || ""] || item.status || "Без статуса"}
                          </div>
                          <div className="mt-2 text-xs text-slate-400">{formatDate(item.createdAt)}</div>
                        </div>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="rounded-2xl border border-dashed border-pine/10 p-6 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                  Пока нет вакансий. Создай первую и отправь ее на модерацию.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <SupportChatPanel
        title="Чат с администрацией"
        description="Можно быстро связаться с админом по модерации вакансий, проблемам с аккаунтом и публикациям."
        emptyTitle="Пока нет администратора в чате"
        emptyDescription="Когда администратор появится на платформе, здесь сразу станет доступен диалог."
      />
    </div>
  );
};
