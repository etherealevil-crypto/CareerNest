import { useEffect, useState } from "react";
import { VacancyCard } from "../components/VacancyCard";
import { dashboardService } from "../services/dashboard.service";
import type { Vacancy } from "../types";

export const FavoritesPage = () => {
  const [items, setItems] = useState<Vacancy[]>([]);

  useEffect(() => {
    const load = async () => {
      const favorites = await dashboardService.favorites();
      setItems(favorites.map((item: { vacancy: Vacancy }) => item.vacancy));
    };

    void load();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold">Избранные вакансии</h1>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
        Сохраняй интересные предложения и возвращайся к ним позже.
      </p>
      <div className="mt-8 grid gap-6">
        {items.map((vacancy) => (
          <VacancyCard key={vacancy.id} vacancy={vacancy} />
        ))}
      </div>
    </div>
  );
};
