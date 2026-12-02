import { Navigate, type RouteObject } from "react-router-dom";

import ProtectedRoute from "../components/routing/ProtectedRoute";
import GuestRoute from "../components/routing/GuestRoute";
import AppShell from "../components/layout/AppShell/AppShell";
import PublicLayout from "../components/layout/PublicLayout/PublicLayout";
import AuthSkeleton from "../features/auth/components/AuthSkeleton";
import HomeSkeleton from "../features/home/components/HomeSkeleton";
import {
  Blog,
  Dashboard,
  EditPost,
  Home,
  LazyPage,
  Login,
  MediaLibrary,
  NewPost,
  NotFound,
  PostPreview,
  Posts,
  Settings,
  SignUp,
  Unauthorized,
} from "./lazyPages";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: (
      <LazyPage fallback={<HomeSkeleton />}>
        <Home />
      </LazyPage>
    ),
  },
  {
    element: <PublicLayout />,
    children: [
      {
        path: "/blog",
        element: (
          <LazyPage>
            <Blog />
          </LazyPage>
        ),
      },
      {
        path: "/stories/:id",
        element: (
          <LazyPage>
            <PostPreview publicReader />
          </LazyPage>
        ),
      },
    ],
  },
  {
    element: <GuestRoute />,
    children: [
      {
        path: "/login",
        element: (
          <LazyPage fallback={<AuthSkeleton variant="login" />}>
            <Login />
          </LazyPage>
        ),
      },
      {
        path: "/signup",
        element: (
          <LazyPage fallback={<AuthSkeleton variant="signup" />}>
            <SignUp />
          </LazyPage>
        ),
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            path: "/dashboard",
            element: (
              <LazyPage>
                <Dashboard />
              </LazyPage>
            ),
          },
          {
            path: "/posts",
            element: (
              <LazyPage>
                <Posts />
              </LazyPage>
            ),
          },
          {
            path: "/posts/new",
            element: (
              <LazyPage>
                <NewPost />
              </LazyPage>
            ),
          },
          {
            path: "/posts/:id",
            element: (
              <LazyPage>
                <PostPreview />
              </LazyPage>
            ),
          },
          {
            path: "/posts/:id/edit",
            element: (
              <LazyPage>
                <EditPost />
              </LazyPage>
            ),
          },
          {
            path: "/media",
            element: (
              <LazyPage>
                <MediaLibrary />
              </LazyPage>
            ),
          },
          {
            path: "/settings",
            element: (
              <LazyPage>
                <Settings />
              </LazyPage>
            ),
          },
          {
            path: "/settings/profile",
            element: <Navigate to="/settings?tab=profile" replace />,
          },
          {
            path: "/settings/security",
            element: <Navigate to="/settings?tab=security" replace />,
          },
          {
            path: "/settings/appearance",
            element: <Navigate to="/settings?tab=appearance" replace />,
          },
        ],
      },
    ],
  },
  {
    path: "/unauthorized",
    element: (
      <LazyPage>
        <Unauthorized />
      </LazyPage>
    ),
  },
  {
    path: "/404",
    element: (
      <LazyPage>
        <NotFound />
      </LazyPage>
    ),
  },
  {
    path: "*",
    element: (
      <LazyPage>
        <NotFound />
      </LazyPage>
    ),
  },
];
