import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { DashboardChart } from "../components/DashboardChart";
import { StatCard } from "../components/StatCard";
import { SupportChatPanel } from "../components/SupportChatPanel";
import { dashboardService } from "../services/dashboard.service";
import type { User, Vacancy } from "../types";
import { formatDate, formatEmploymentType, formatMoney } from "../utils/format";

const roleLabels: Record<User["role"], string> = {
  USER: "Соискатель",
  EMPLOYER: "Работодатель",
  ADMIN: "Администратор"
};

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    users: 0,
    companies: 0,
    vacancies: 0,
    applications: 0
  });
  const [queue, setQueue] = useState<Vacancy[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [processingId, setProcessingId] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [statsResponse, queueResponse, usersResponse] = await Promise.all([
          dashboardService.adminStats(),
          dashboardService.moderationQueue(),
          dashboardService.adminUsers()
        ]);

        setStats({
          users: statsResponse.totals.users,
          companies: statsResponse.totals.companies,
          vacancies: statsResponse.totals.vacancies,
          applications: statsResponse.totals.applications
        });
        setQueue(queueResponse);
        setUsers(usersResponse);
      } catch (error) {
        const message = axios.isAxiosError(error)
          ? error.response?.data?.message || "Не удалось загрузить админ-панель"
          : "Не удалось загрузить админ-панель";
        toast.error(message);
      }
    };

    void load();
  }, []);

  const moderateVacancy = async (
    vacancyId: string,
    status: "PUBLISHED" | "ARCHIVED",
    successMessage: string
  ) => {
    setProcessingId(vacancyId);

    try {
      await dashboardService.moderateVacancy(vacancyId, status);
      setQueue((current) => current.filter((item) => item.id !== vacancyId));
      toast.success(successMessage);
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Не удалось обновить статус вакансии"
        : "Не удалось обновить статус вакансии";
      toast.error(message);
    } finally {
      setProcessingId("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Пользователи" value={stats.users} hint="всего аккаунтов на платформе" />
        <StatCard label="Компании" value={stats.companies} hint="активные профили работодателей" />
        <StatCard label="Вакансии" value={stats.vacancies} hint="все вакансии в базе" />
        <StatCard label="Отклики" value={stats.applications} hint="отклики кандидатов" />
      </div>

      <DashboardChart />

      <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
                Модерация
              </div>
              <h2 className="mt-3 text-2xl font-bold text-ink dark:text-white">
                Очередь проверки вакансий
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Здесь ты можешь вручную публиковать или отклонять вакансии, которые создают
                работодатели с других аккаунтов.
              </p>
            </div>
            <div className="rounded-2xl border border-pine/10 bg-white/70 px-4 py-3 text-sm dark:border-white/10 dark:bg-white/5">
              <div className="text-slate-500 dark:text-slate-400">Ожидают решения</div>
              <div className="mt-1 text-2xl font-bold text-ink dark:text-white">{queue.length}</div>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {queue.length ? (
              queue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border border-pine/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-accent dark:bg-white/10">
                          {item.internship ? "Стажировка" : formatEmploymentType(item.employmentType)}
                        </span>
                        <span className="rounded-full border border-pine/10 px-3 py-1 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                          На модерации
                        </span>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-ink dark:text-white">{item.title}</div>
                        <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {item.company.name} • {item.city || "Гибкая локация"}
                        </div>
                      </div>
                      <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {item.description}
                      </p>
                      <div className="flex flex-wrap gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <span>{formatMoney(item.salaryFrom, item.salaryTo)}</span>
                        <span>•</span>
                        <span>Создана {formatDate(item.createdAt)}</span>
                        <span>•</span>
                        <span>{item.skills.join(", ") || "Навыки не указаны"}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                      <button
                        type="button"
                        className="button-primary"
                        disabled={processingId === item.id}
                        onClick={() =>
                          void moderateVacancy(item.id, "PUBLISHED", "Вакансия опубликована")
                        }
                      >
                        {processingId === item.id ? "Сохраняем..." : "Одобрить"}
                      </button>
                      <button
                        type="button"
                        className="button-secondary"
                        disabled={processingId === item.id}
                        onClick={() =>
                          void moderateVacancy(item.id, "ARCHIVED", "Вакансия отклонена")
                        }
                      >
                        Отклонить
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-pine/10 p-6 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                Сейчас очередь пустая. Как только работодатель отправит новую вакансию, она
                появится здесь на одобрение.
              </div>
            )}
          </div>
        </div>

        <div className="panel p-6">
          <div className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
            Аккаунты
          </div>
          <h2 className="mt-3 text-2xl font-bold text-ink dark:text-white">
            Пользователи платформы
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Быстрый обзор зарегистрированных аккаунтов и их ролей.
          </p>

          <div className="soft-scrollbar mt-6 max-h-[640px] space-y-3 overflow-y-auto pr-1">
            {users.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-pine/10 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-ink dark:text-white">{item.fullName}</div>
                    <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {item.email}
                    </div>
                    {(item.country || item.city) && (
                      <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {[item.country, item.city].filter(Boolean).join(", ")}
                      </div>
                    )}
                  </div>
                  <span className="rounded-full border border-pine/10 px-3 py-1 text-xs font-semibold text-pine dark:border-white/10 dark:text-slate-200">
                    {roleLabels[item.role]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SupportChatPanel
        title="Онлайн-чат с аккаунтами"
        description="Отвечай работодателям и кандидатам прямо из админки. Сообщения обновляются автоматически."
        emptyTitle="Пока нет диалогов"
        emptyDescription="Когда пользователи начнут писать в поддержку, их диалоги появятся здесь."
      />
    </div>
  );
};
