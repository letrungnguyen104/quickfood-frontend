import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export default function RequireRole({ roles, children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/401" state={{ from: location }} replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/403" state={{ from: location }} replace />;
  }

  return children;
}
