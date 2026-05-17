import { Heart, MapPin, Rocket, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import type { Vacancy } from "../types";
import { formatDate, formatEmploymentType, formatMoney } from "../utils/format";

type Props = {
  vacancy: Vacancy;
};

export const VacancyCard = ({ vacancy }: Props) => (
  <article className="panel group p-6 transition duration-300 hover:-translate-y-1">
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {vacancy.internship && (
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-accent dark:bg-orange-950/50 dark:text-orange-200">
              Стажировка
            </span>
          )}
          {vacancy.isRemote && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
              Удаленно
            </span>
          )}
        </div>
        <h3 className="text-xl font-bold text-ink dark:text-white">{vacancy.title}</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{vacancy.company.name}</p>
      </div>
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-pine/10 text-slate-500 transition hover:border-accent/30 hover:text-accent"
      >
        <Heart size={16} />
      </button>
    </div>

    <p className="mt-5 max-h-[84px] overflow-hidden text-sm leading-7 text-slate-600 dark:text-slate-300">
      {vacancy.description}
    </p>

    <div className="mt-5 grid gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
      <div className="flex items-center gap-2">
        <Wallet size={16} className="text-accent" />
        {formatMoney(vacancy.salaryFrom, vacancy.salaryTo)}
      </div>
      <div className="flex items-center gap-2">
        <MapPin size={16} className="text-accent" />
        {vacancy.city || "Гибкая локация"}
      </div>
      <div className="flex items-center gap-2">
        <Rocket size={16} className="text-accent" />
        {formatEmploymentType(vacancy.employmentType)}
      </div>
      <div>Опубликовано {formatDate(vacancy.createdAt)}</div>
    </div>

    <div className="mt-5 flex flex-wrap gap-2">
      {vacancy.skills.map((skill) => (
        <span
          key={skill}
          className="rounded-full border border-pine/10 px-3 py-1 text-xs font-medium text-pine dark:border-white/10 dark:text-orange-200"
        >
          {skill}
        </span>
      ))}
    </div>

    <div className="mt-6 flex items-center justify-between">
      <div className="text-sm text-slate-500 dark:text-slate-400">
        {vacancy._count?.applications || 0} откликов
      </div>
      <Link to={`/vacancies/${vacancy.id}`} className="button-primary">
        Подробнее
      </Link>
    </div>
  </article>
);
