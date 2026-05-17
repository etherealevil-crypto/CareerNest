import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="panel p-8">
        <h1 className="font-display text-4xl font-bold">С возвращением</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Войди, чтобы продолжить поиск или управлять своими вакансиями.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            await login(form);
            navigate("/dashboard");
          }}
        >
          <input
            className="input"
            placeholder="Почта"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          <input
            className="input"
            placeholder="Пароль"
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
          <button type="submit" className="button-primary w-full">
            Войти
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-500">
          Нет аккаунта?{" "}
          <Link to="/register" className="font-semibold text-accent">
            Создать
          </Link>
        </p>
      </div>
    </div>
  );
};
