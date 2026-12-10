import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthSkeleton from "../../features/auth/components/AuthSkeleton";
import { useAuth } from "../../features/auth/hooks/useAuth";

function getRedirectTarget(state: unknown): string {
  const from = (
    state as { from?: { pathname?: string; search?: string; hash?: string } } | null
  )?.from;

  if (
    from &&
    typeof from.pathname === "string" &&
    from.pathname.startsWith("/") &&
    !from.pathname.startsWith("//")
  ) {
    return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
  }

  return "/dashboard";
}

function GuestRoute() {
  const { user, loading } = useAuth();
  const { pathname, state } = useLocation();

  if (loading) {
    const variant = pathname.startsWith("/signup") ? "signup" : "login";
    return <AuthSkeleton variant={variant} />;
  }

  if (user) {
    return <Navigate to={getRedirectTarget(state)} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
