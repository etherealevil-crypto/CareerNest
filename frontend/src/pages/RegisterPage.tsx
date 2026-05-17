import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { validateFullName } from "../utils/validation";

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "USER"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="panel p-8">
        <h1 className="font-display text-4xl font-bold">Создать аккаунт</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Зарегистрируйся как соискатель или работодатель и получи доступ к своему кабинету.
        </p>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();

            const fullNameError = validateFullName(form.fullName);
            if (fullNameError) {
              toast.error(fullNameError);
              return;
            }

            setIsSubmitting(true);

            try {
              await register({
                ...form,
                fullName: form.fullName.trim(),
                email: form.email.trim().toLowerCase()
              });
              navigate("/dashboard");
            } catch (error) {
              const message = axios.isAxiosError(error)
                ? error.response?.data?.message || "Не удалось зарегистрироваться"
                : "Не удалось зарегистрироваться";
              toast.error(message);
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <input
            className="input"
            placeholder="Имя и фамилия"
            value={form.fullName}
            onChange={(event) => setForm({ ...form, fullName: event.target.value })}
          />
          <p className="text-xs text-slate-500">
            Укажи настоящее имя и фамилию, например: `Иван Петров`
          </p>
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
          <select
            className="input"
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
          >
            <option value="USER">Соискатель</option>
            <option value="EMPLOYER">Работодатель</option>
          </select>
          <button type="submit" className="button-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? "Создаем аккаунт..." : "Создать аккаунт"}
          </button>
        </form>
      </div>
    </div>
  );
};
