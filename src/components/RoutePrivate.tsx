import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

interface RutaPrivadaProps {
  roles?: string | string[];
}

export const RoutePrivate: React.FC<RutaPrivadaProps> = ({ roles }) => {
  const {token, user} = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  const rolesRequeridos = Array.isArray(roles) ? roles : roles ? [roles] : [];

  if (
    rolesRequeridos.length > 0 &&
    (!user?.rol || !rolesRequeridos.includes(user?.rol))
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};