import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { UserDashboardPage } from "./UserDashboardPage";
import { EmployerDashboardPage } from "./EmployerDashboardPage";
import { AdminDashboardPage } from "./AdminDashboardPage";

export const DashboardPage = () => {
  const { user, refreshUser } = useAuth();

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold">Личный кабинет</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Центр управления сервисом с отдельными сценариями для соискателя, работодателя и администратора.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/profile" className="button-secondary">
            Редактировать профиль
          </Link>
          <Link to="/vacancies" className="button-primary">
            Смотреть вакансии
          </Link>
        </div>
      </div>

      {user?.role === "EMPLOYER" && <EmployerDashboardPage />}
      {user?.role === "ADMIN" && <AdminDashboardPage />}
      {user?.role === "USER" && <UserDashboardPage />}
    </div>
  );
};
