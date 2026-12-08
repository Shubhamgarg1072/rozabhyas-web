import type { ComponentType } from "react";
import type { RouteObject } from "react-router";
import {
  RequireAdmin,
  RequireAuth,
  RequireOnboarding,
} from "@/features/auth/guards";
import { PageSkeleton } from "@/shared/components/States";
import { Layout } from "./Layout";
import { NotFound, RouteError } from "./RouteError";

// each page is its own chunk, loaded by the router before it navigates
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const routes: RouteObject[] = [
  {
    errorElement: <RouteError />,
    HydrateFallback: PageSkeleton,
    children: [
      { path: "/login", lazy: page(() => import("@/features/auth/LoginPage")) },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <Layout />,
            children: [
              {
                path: "/onboarding",
                lazy: page(
                  () => import("@/features/onboarding/OnboardingPage"),
                ),
              },
              {
                element: <RequireOnboarding />,
                children: [
                  {
                    index: true,
                    lazy: page(
                      () => import("@/features/dashboard/DashboardPage"),
                    ),
                  },
                ],
              },
              { element: <RequireAdmin />, children: [] },
              { path: "*", element: <NotFound /> },
            ],
          },
        ],
      },
    ],
  },
];
