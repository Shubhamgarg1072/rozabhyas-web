import { render } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { App } from "@/app/App";
import { createQueryClient } from "@/app/queryClient";
import { routes } from "@/app/routes";
import { useAuthStore } from "@/features/auth/authStore";
import { connectAuth } from "@/features/auth/session";
import { useAttemptStore } from "@/features/mock-exam/attemptStore";

// the real routes + providers on a memory router, api answered by msw
export function renderApp(path = "/") {
  useAuthStore.setState({ token: null, user: null });
  useAttemptStore.getState().reset();
  const queryClient = createQueryClient();
  connectAuth(queryClient);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<App queryClient={queryClient} router={router} />);
  return { router };
}
