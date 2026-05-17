import { BriefcaseBusiness, Heart, LayoutDashboard, LogOut, Menu, UserCircle2 } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "../hooks/useAuth";

const links = [
  { to: "/", label: "Главная" },
  { to: "/vacancies", label: "Вакансии" },
  { to: "/favorites", label: "Избранное" }
];

export const Navbar = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/30 bg-mist/85 backdrop-blur-xl dark:border-white/5 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pine text-white dark:bg-accent">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <div className="font-display text-xl font-bold">CareerNest</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              платформа для поиска работы и стажировок
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-pine shadow-sm dark:bg-slate-900 dark:text-orange-200"
                    : "text-slate-600 hover:bg-white/70 hover:text-pine dark:text-slate-300 dark:hover:bg-slate-900"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/dashboard" className="button-secondary gap-2">
                <LayoutDashboard size={16} />
                Кабинет
              </Link>
              <button type="button" onClick={logout} className="button-primary gap-2">
                <LogOut size={16} />
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="button-secondary">
                Войти
              </Link>
              <Link to="/register" className="button-primary">
                Создать аккаунт
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-pine/15 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Открыть меню"
        >
          <Menu size={18} />
        </button>
      </div>

      {open && (
        <div className="border-t border-white/20 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className="rounded-2xl bg-white/70 px-4 py-3 dark:bg-slate-900">
                {link.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <Link to="/dashboard" className="button-secondary gap-2">
                  <UserCircle2 size={16} />
                  Кабинет
                </Link>
                <Link to="/favorites" className="button-secondary gap-2">
                  <Heart size={16} />
                  Избранное
                </Link>
                <button type="button" onClick={logout} className="button-primary">
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="button-secondary">
                  Войти
                </Link>
                <Link to="/register" className="button-primary">
                  Создать аккаунт
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
