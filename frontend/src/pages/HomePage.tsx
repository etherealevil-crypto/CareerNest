import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Building2, Search, ShieldCheck, Sparkles } from "lucide-react";
import { SectionHeading } from "../components/SectionHeading";
import { StatCard } from "../components/StatCard";
import { VacancyCard } from "../components/VacancyCard";
import { demoVacancies } from "../data/demo";

export const HomePage = () => (
  <div>
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel overflow-hidden p-8 sm:p-10"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-accent dark:bg-orange-950/50 dark:text-orange-200">
            <Sparkles size={16} />
            платформа карьерного поиска
          </div>
          <h1 className="max-w-3xl font-display text-5xl font-bold leading-tight sm:text-6xl">
            Современный сервис для поиска вакансий, стажировок и подбора кандидатов.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            CareerNest объединяет соискателей, работодателей и администраторов в одном
            профессиональном продукте с поиском в реальном времени, фильтрами, аналитикой и
            понятным процессом отклика.
          </p>

          <div className="mt-8 flex flex-col gap-4 rounded-[2rem] bg-white/80 p-4 dark:bg-slate-950/70 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-pine/10 bg-white px-4 py-4 dark:border-white/10 dark:bg-slate-950">
              <Search size={18} className="text-accent" />
              <span className="text-sm text-slate-500">
                Frontend, дизайн, backend, аналитика...
              </span>
            </div>
            <Link to="/vacancies" className="button-primary gap-2">
              Смотреть вакансии
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <StatCard label="Вакансии" value="1 200+" hint="актуальные предложения" />
            <StatCard label="Компании" value="80+" hint="проверенные работодатели" />
            <StatCard label="Отклики" value="24ч" hint="средняя скорость ответа" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid gap-4"
        >
          <div className="panel p-6">
            <Building2 className="text-accent" />
            <h3 className="mt-4 text-2xl font-bold">Для работодателей</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Публикуйте вакансии, управляйте откликами, отслеживайте кандидатов и выстраивайте
              процесс найма в одном кабинете.
            </p>
          </div>
          <div className="panel p-6">
            <ShieldCheck className="text-accent" />
            <h3 className="mt-4 text-2xl font-bold">Для администраторов</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
              Модерируйте публикации, контролируйте качество контента, анализируйте статистику и
              поддерживайте доверие к платформе.
            </p>
          </div>
        </motion.div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Актуальные вакансии"
        title="Подборка предложений от проверенных компаний"
        description="Сравнивайте условия, формат работы, требования и быстро находите подходящие вакансии и стажировки."
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {demoVacancies.map((vacancy, index) => (
          <motion.div
            key={vacancy.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.08 }}
          >
            <VacancyCard vacancy={vacancy} />
          </motion.div>
        ))}
      </div>
    </section>
  </div>
);
