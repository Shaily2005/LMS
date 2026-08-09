import { Navigate } from "react-router-dom";
import { getStoredUser, isAuthenticated } from "../services/auth";

export default function ProtectedRoute({ role, children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (role) {
    const user = getStoredUser();
    if (!user || user.role !== role) {
      const fallback =
        user?.role === "instructor"
          ? "/instructor/dashboard"
          : "/student/dashboard";
      return <Navigate to={fallback} replace />;
    }
  }

  return children;
}