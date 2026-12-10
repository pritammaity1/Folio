import { lazy, Suspense, type ReactNode } from "react";
import RouteFallback from "./RouteFallback";

export const PublicLayout = lazy(
  () => import("../components/layout/PublicLayout/PublicLayout"),
);
export const AppShell = lazy(
  () => import("../components/layout/AppShell/AppShell"),
);
export const GuestRoute = lazy(
  () => import("../components/routing/GuestRoute"),
);
export const ProtectedRoute = lazy(
  () => import("../components/routing/ProtectedRoute"),
);
export const Blog = lazy(() => import("../pages/blog/Blog/Blog"));
export const SignUp = lazy(() => import("../pages/auth/Signup/SignUp"));
export const Login = lazy(() => import("../pages/auth/Login/Login"));
export const Dashboard = lazy(
  () => import("../pages/dashboard/Dashboard/Dashboard"),
);
export const Posts = lazy(() => import("../pages/posts/Posts/Posts"));
export const NewPost = lazy(() => import("../pages/posts/NewPost/NewPost"));
export const EditPost = lazy(() => import("../pages/posts/EditPost/EditPost"));
export const PostPreview = lazy(
  () => import("../pages/posts/PostPreview/PostPreview"),
);
export const MediaLibrary = lazy(
  () => import("../pages/media/MediaLibrary/MediaLibrary"),
);
export const Settings = lazy(
  () => import("../pages/settings/Settings/Settings"),
);
export const NotFound = lazy(() => import("../pages/system/NotFound"));
export const Unauthorized = lazy(() => import("../pages/system/Unauthorized"));

export function LazyPage({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <Suspense fallback={fallback ?? <RouteFallback />}>{children}</Suspense>;
}
