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
                  {
                    path: "/mocks",
                    lazy: page(
                      () => import("@/features/mock-exam/MockListPage"),
                    ),
                  },
                  {
                    path: "/mocks/:mockId",
                    lazy: page(
                      () => import("@/features/mock-exam/InstructionsPage"),
                    ),
                  },
                  {
                    path: "/results/:sessionId",
                    lazy: page(() => import("@/features/mock-exam/ResultPage")),
                  },
                ],
              },
              {
                element: <RequireAdmin />,
                children: [
                  {
                    path: "/admin/questions",
                    lazy: page(
                      () =>
                        import("@/features/admin-questions/QuestionBankPage"),
                    ),
                  },
                ],
              },
              { path: "*", element: <NotFound /> },
            ],
          },
          {
            // exam screen has no main nav, fewer ways to leave by accident
            element: <RequireOnboarding />,
            children: [
              {
                path: "/mocks/:mockId/attempt",
                lazy: page(() => import("@/features/mock-exam/ExamPage")),
              },
            ],
          },
        ],
      },
    ],
  },
];
