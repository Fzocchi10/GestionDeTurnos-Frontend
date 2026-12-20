import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import ROLES from "../model/Roles";

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.rol === ROLES.SUPER_ADMIN) {
    return <Navigate to="/super-admin-home" replace />;
  } else if (user.rol === ROLES.ADMIN) {
    return <Navigate to="/admin-home" replace />;
  } else if (user.rol === ROLES.PROFESIONAL) {
    return <Navigate to="/professional-home" replace />;
  } else if (user.rol === ROLES.PATIENT) {
    return <Navigate to="/patient-home" replace />;
  } else {
    return <Navigate to="/" replace />;
  }
}
