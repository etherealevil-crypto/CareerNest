import { Link } from "react-router-dom";

export const NotFoundPage = () => (
  <div className="mx-auto max-w-2xl px-4 py-20 text-center">
    <div className="panel p-10">
      <p className="text-sm uppercase tracking-[0.25em] text-accent">404</p>
      <h1 className="mt-4 font-display text-5xl font-bold">Страница не найдена</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-300">
        Такой страницы нет, но сам сервис уже готов к просмотру.
      </p>
      <Link to="/" className="button-primary mt-6">
        На главную
      </Link>
    </div>
  </div>
);
