import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useParams, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Clock3, MapPin, Wallet } from "lucide-react";
import { vacancyService } from "../services/vacancy.service";
import { dashboardService } from "../services/dashboard.service";
import type { User, Vacancy } from "../types";
import { formatEmploymentType, formatMoney } from "../utils/format";
import { useAuth } from "../hooks/useAuth";

export const VacancyDetailsPage = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [vacancy, setVacancy] = useState<Vacancy | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await vacancyService.getById(id);
      setVacancy(data);
    };

    void load();
  }, [id]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    const loadProfile = async () => {
      const data = await dashboardService.userProfile();
      setProfile(data);
    };

    void loadProfile();
  }, [user]);

  if (!vacancy) {
    return <div className="p-10 text-center">Загружаем вакансию...</div>;
  }

  const canApply = user?.role === "USER";
  const alreadyApplied = Boolean(
    profile?.applications?.some((application) => application.vacancy.id === vacancy.id)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="panel p-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-accent dark:bg-orange-950/50 dark:text-orange-200">
              {vacancy.internship ? "Стажировка" : formatEmploymentType(vacancy.employmentType)}
            </div>
            <h1 className="font-display text-4xl font-bold">{vacancy.title}</h1>
            <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-2">
                <BriefcaseBusiness size={16} className="text-accent" />
                {vacancy.company.name}
              </span>
              <span className="flex items-center gap-2">
                <MapPin size={16} className="text-accent" />
                {vacancy.city}
              </span>
              <span className="flex items-center gap-2">
                <Wallet size={16} className="text-accent" />
                {formatMoney(vacancy.salaryFrom, vacancy.salaryTo)}
              </span>
              <span className="flex items-center gap-2">
                <Clock3 size={16} className="text-accent" />
                {vacancy.experienceLevel}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-3 lg:w-[320px]">
            <button
              type="button"
              className="button-primary"
              disabled={isApplying || alreadyApplied || !canApply}
              onClick={async () => {
                if (!user) {
                  navigate("/login");
                  return;
                }

                if (user.role !== "USER") {
                  toast.error("Откликаться на вакансии могут только соискатели");
                  return;
                }

                setIsApplying(true);

                try {
                  await vacancyService.apply(vacancy.id, {
                    coverLetter: coverLetter.trim() || undefined,
                    resumeId: profile?.resumes?.find((resume) => resume.isPrimary)?.id
                  });

                  const nextProfile = await dashboardService.userProfile();
                  setProfile(nextProfile);
                  setCoverLetter("");
                  toast.success("Отклик отправлен");
                } catch (error) {
                  const message = axios.isAxiosError(error)
                    ? error.response?.data?.message || "Не удалось отправить отклик"
                    : "Не удалось отправить отклик";
                  toast.error(message);
                } finally {
                  setIsApplying(false);
                }
              }}
            >
              {alreadyApplied ? "Вы уже откликнулись" : isApplying ? "Отправляем..." : "Откликнуться"}
            </button>

            {!user && (
              <p className="text-sm text-slate-500">
                Войди в аккаунт, чтобы откликаться на вакансии.
              </p>
            )}

            {user?.role && user.role !== "USER" && (
              <p className="text-sm text-slate-500">
                Отклик доступен только для аккаунта соискателя.
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <h2 className="text-xl font-bold">О вакансии</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600 dark:text-slate-300">
              {vacancy.description}
            </p>

            <h3 className="mt-8 text-lg font-bold">Навыки</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {vacancy.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-pine/10 px-3 py-1 text-sm dark:border-white/10"
                >
                  {skill}
                </span>
              ))}
            </div>

            {canApply && (
              <div className="mt-8">
                <h3 className="text-lg font-bold">Сопроводительное письмо</h3>
                <textarea
                  className="input mt-4 min-h-36"
                  placeholder="Коротко расскажи, почему тебе интересна эта вакансия."
                  value={coverLetter}
                  onChange={(event) => setCoverLetter(event.target.value)}
                />
              </div>
            )}
          </div>

          <aside className="panel p-5">
            <h3 className="text-lg font-bold">Кратко</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <div>Компания: {vacancy.company.name}</div>
              <div>Тип: {formatEmploymentType(vacancy.employmentType)}</div>
              <div>Удаленно: {vacancy.isRemote ? "Да" : "Нет"}</div>
              <div>Оплачиваемая стажировка: {vacancy.internship?.isPaid ? "Да" : "Нет"}</div>
              <div>График: {vacancy.internship?.schedule || "Гибкий"}</div>
              <div>Откликов: {vacancy._count?.applications || 0}</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
