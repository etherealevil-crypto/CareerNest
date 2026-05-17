import { useEffect, useState, startTransition } from "react";
import { Search } from "lucide-react";
import { FilterPanel } from "../components/FilterPanel";
import { VacancyCard } from "../components/VacancyCard";
import { useDebounce } from "../hooks/useDebounce";
import { vacancyService } from "../services/vacancy.service";
import type { Vacancy } from "../types";

export const VacanciesPage = () => {
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<{ id: string; label: string }[]>([]);
  const [items, setItems] = useState<Vacancy[]>([]);
  const [filters, setFilters] = useState({
    city: "",
    employmentType: "",
    minSalary: "",
    skill: "",
    internshipOnly: false
  });
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    const load = async () => {
      const response = await vacancyService.list({
        search: debouncedSearch,
        city: filters.city,
        employmentType: filters.employmentType,
        minSalary: filters.minSalary,
        skills: filters.skill,
        internship: filters.internshipOnly
      });

      startTransition(() => setItems(response.items));
    };

    void load();
  }, [debouncedSearch, filters]);

  useEffect(() => {
    const loadSuggestions = async () => {
      if (!debouncedSearch) {
        setSuggestions([]);
        return;
      }

      const response = await vacancyService.suggestions(debouncedSearch);
      setSuggestions(response);
    };

    void loadSuggestions();
  }, [debouncedSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Вакансии и стажировки</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
          Ищи предложения в реальном времени и фильтруй их по городу, зарплате, типу занятости,
          стажировкам и навыкам.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <FilterPanel value={filters} onChange={setFilters} />

        <div>
          <div className="panel relative p-4">
            <div className="flex items-center gap-3 rounded-2xl border border-pine/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950">
              <Search size={18} className="text-accent" />
              <input
                className="w-full bg-transparent text-sm outline-none"
                placeholder="Поиск по должности, компании или навыку"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            {suggestions.length > 0 && (
              <div className="mt-3 rounded-2xl border border-pine/10 bg-white p-2 shadow-card dark:border-white/10 dark:bg-slate-900">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSearch(item.label)}
                    className="block w-full rounded-xl px-3 py-3 text-left text-sm transition hover:bg-sand dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-6">
            {items.map((vacancy) => (
              <VacancyCard key={vacancy.id} vacancy={vacancy} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
