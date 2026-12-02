import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthSkeleton from "../../features/auth/components/AuthSkeleton";
import { useAuth } from "../../features/auth/hooks/useAuth";

function GuestRoute() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) {
    const variant = pathname.startsWith("/signup") ? "signup" : "login";
    return <AuthSkeleton variant={variant} />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
