import { useEffect, useState } from "react";
import { DashboardChart } from "../components/DashboardChart";
import { StatCard } from "../components/StatCard";
import { SupportChatPanel } from "../components/SupportChatPanel";
import { dashboardService } from "../services/dashboard.service";
import type { Application, User } from "../types";
import { formatApplicationStatus, formatDate } from "../utils/format";

export const UserDashboardPage = () => {
  const [profile, setProfile] = useState<User | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await dashboardService.userProfile();
      setProfile(data);
      setApplications(data.applications || []);
    };

    void load();
  }, []);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Отклики" value={applications.length} hint="история отправленных откликов" />
        <StatCard label="Избранное" value={profile?.favorites?.length || 0} hint="сохраненные вакансии" />
        <StatCard label="Навыки" value={profile?.skills?.length || 0} hint="указано в профиле" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
                Профиль соискателя
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold text-ink dark:text-white">
                {profile?.fullName || "Профиль пока не заполнен"}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                {profile?.headline ||
                  "Добавь краткий заголовок, чтобы работодатели быстрее понимали твой профиль и специализацию."}
              </p>
            </div>
            <div className="rounded-2xl border border-pine/10 bg-white/70 px-4 py-3 text-sm dark:border-white/10 dark:bg-white/5">
              <div className="font-semibold text-ink dark:text-white">Статус профиля</div>
              <div className="mt-2 text-slate-600 dark:text-slate-300">
                {profile?.country && profile?.city && profile?.phone && profile?.bio && profile?.skills?.length
                  ? "Готов к откликам"
                  : "Нужно заполнить еще несколько полей"}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-pine/10 p-4 dark:border-white/10">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Локация</div>
              <div className="mt-2 font-semibold text-ink dark:text-white">
                {profile?.country && profile?.city
                  ? `${profile.country}, ${profile.city}`
                  : profile?.city || profile?.country || "Не указана"}
              </div>
            </div>
            <div className="rounded-2xl border border-pine/10 p-4 dark:border-white/10">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Телефон</div>
              <div className="mt-2 font-semibold text-ink dark:text-white">
                {profile?.phone || "Не указан"}
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-pine/10 p-5 dark:border-white/10">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Обо мне</div>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {profile?.bio ||
                "Добавь несколько предложений о себе, опыте и карьерных целях, чтобы профиль выглядел сильнее."}
            </p>
          </div>

          <div className="mt-6">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Навыки</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile?.skills?.length ? (
                profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-pine/10 px-3 py-1 text-sm dark:border-white/10"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <div className="text-sm text-slate-500">Пока не добавлены</div>
              )}
            </div>
          </div>
        </div>

        <DashboardChart />
      </div>

      <div className="panel p-6">
        <h2 className="text-2xl font-bold text-ink dark:text-white">Последние отклики</h2>
        <div className="mt-5 space-y-4">
          {applications.length ? (
            applications.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-pine/10 p-4 dark:border-white/10"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="font-semibold text-ink dark:text-white">{item.vacancy.title}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {item.vacancy.company.name}
                    </div>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {formatApplicationStatus(item.status)} • {formatDate(item.createdAt)}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-pine/10 p-6 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
              Пока нет откликов. Открой вакансии и отправь первый отклик.
            </div>
          )}
        </div>
      </div>

      <SupportChatPanel
        title="Чат с администрацией"
        description="Если нужно решить вопрос по отклику, аккаунту или вакансии, напиши администрации прямо здесь."
        emptyTitle="Администратор пока не подключен"
        emptyDescription="Как только на платформе появится администратор, ты сможешь написать ему прямо из кабинета."
      />
    </div>
  );
};
