import { Navigate, type RouteObject } from "react-router-dom";

import Home from "../pages/public/Home/Home";
import {
  AppShell,
  Blog,
  Dashboard,
  EditPost,
  GuestRoute,
  LazyPage,
  Login,
  MediaLibrary,
  NewPost,
  NotFound,
  PostPreview,
  Posts,
  ProtectedRoute,
  PublicLayout,
  Settings,
  SignUp,
  Unauthorized,
} from "./lazyPages";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    element: (
      <LazyPage>
        <PublicLayout />
      </LazyPage>
    ),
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
    element: (
      <LazyPage>
        <GuestRoute />
      </LazyPage>
    ),
    children: [
      {
        path: "/login",
        element: (
          <LazyPage>
            <Login />
          </LazyPage>
        ),
      },
      {
        path: "/signup",
        element: (
          <LazyPage>
            <SignUp />
          </LazyPage>
        ),
      },
    ],
  },
  {
    element: (
      <LazyPage>
        <ProtectedRoute />
      </LazyPage>
    ),
    children: [
      {
        element: (
          <LazyPage>
            <AppShell />
          </LazyPage>
        ),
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
