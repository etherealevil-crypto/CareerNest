import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import type { Role } from "../types";

type Props = {
  children: ReactElement;
  roles?: Role[];
};

export const ProtectedRoute = ({ children, roles }: Props) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="p-10 text-center">Загрузка...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
