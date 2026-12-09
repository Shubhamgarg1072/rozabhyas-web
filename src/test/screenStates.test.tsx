import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { useAuthStore } from "@/features/auth/authStore";
import { server, TEST_API_BASE } from "@/mocks/server";
import { logIn, markOnboarded } from "./helpers";
import { renderApp } from "./renderApp";

const mocksUrl = `${TEST_API_BASE}/mocks`;

async function openMockList() {
  const user = userEvent.setup();
  const { router } = renderApp("/login");
  await logIn(user, "states@example.com");
  await screen.findByRole("heading", { name: "Set up your preparation" });
  markOnboarded();
  await router.navigate("/mocks");
  await screen.findByRole("heading", { name: "Mock tests" });
  return { user, router };
}

describe("mock list states", () => {
  it("shows the mocks for the student's exam", async () => {
    await openMockList();
    expect(
      await screen.findByRole("link", { name: "Start HP GK Sectional 1" }),
    ).toBeInTheDocument();
  });

  it("shows an error and recovers on retry", async () => {
    // 4xx is not retried by the query client, so the error shows at once
    server.use(
      http.get(mocksUrl, () =>
        HttpResponse.json(
          { error: { code: "BAD_REQUEST", message: "Could not load mocks" } },
          { status: 400 },
        ),
      ),
    );
    const { user } = await openMockList();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load mocks",
    );

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(
      await screen.findByRole("link", { name: "Start HP GK Sectional 1" }),
    ).toBeInTheDocument();
  });

  it("shows an empty state when the exam has no mocks", async () => {
    server.use(http.get(mocksUrl, () => HttpResponse.json({ data: [] })));
    await openMockList();
    expect(await screen.findByText("No mock tests yet")).toBeInTheDocument();
  });

  it("logs the user out when the session expires", async () => {
    const user = userEvent.setup();
    const { router } = renderApp("/login");
    await logIn(user, "expired@example.com");
    await screen.findByRole("heading", { name: "Set up your preparation" });
    server.use(
      http.get(mocksUrl, () =>
        HttpResponse.json(
          { error: { code: "UNAUTHORIZED", message: "Expired" } },
          { status: 401 },
        ),
      ),
    );
    markOnboarded();
    await router.navigate("/mocks");
    expect(
      await screen.findByRole("heading", { name: "Log in to practise" }),
    ).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBeNull();
  });
});

describe("not found", () => {
  it("shows a 404 page with a way back", async () => {
    const user = userEvent.setup();
    const { router } = renderApp("/login");
    await logIn(user, "lost@example.com");
    await screen.findByRole("heading", { name: "Set up your preparation" });
    await router.navigate("/no-such-page");
    expect(
      await screen.findByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to dashboard" }),
    ).toHaveAttribute("href", "/");
  });
});
