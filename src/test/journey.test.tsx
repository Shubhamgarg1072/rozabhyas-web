import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderApp } from "./renderApp";

async function logIn(user: ReturnType<typeof userEvent.setup>, email: string) {
  await user.type(await screen.findByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), "secret123");
  await user.click(screen.getByRole("button", { name: "Log in" }));
}

describe("student journey", () => {
  it("logs in, onboards, takes a sectional mock and sees the score", async () => {
    const user = userEvent.setup();
    const { router } = renderApp("/");

    // guard sends us to login
    await screen.findByRole("heading", { name: "Log in to practise" });

    // validation
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Enter a valid email address"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(
      "Enter a valid email address",
    );
    expect(
      screen.getByText("Password must be at least 6 characters"),
    ).toBeInTheDocument();

    await logIn(user, "meera@example.com");

    // onboarding, first submit empty to see the errors
    await screen.findByRole("heading", { name: "Set up your preparation" });
    expect(screen.getByLabelText(/HPRCA JOA Accounts/)).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Save and continue" }));
    expect(
      await screen.findByText("Choose the exam you are preparing for"),
    ).toBeInTheDocument();
    expect(screen.getByText("Pick at least one subject")).toBeInTheDocument();

    await user.click(screen.getByLabelText(/HPRCA Patwari/));
    await user.click(screen.getByLabelText("20 min"));
    await user.click(screen.getByLabelText("HP GK"));
    await user.click(screen.getByRole("button", { name: "Save and continue" }));

    // dashboard
    await screen.findByRole("heading", { name: /Namaste, Meera/ });
    expect(await screen.findByText("No results yet")).toBeInTheDocument();
    await user.click(
      await screen.findByRole("link", { name: "Start HP GK Sectional 1" }),
    );

    // instructions
    const start = await screen.findByRole("button", { name: "Start test" });
    expect(start).toBeDisabled();
    await user.click(screen.getByLabelText(/I'm ready/));
    await user.click(start);

    // exam: q1 right (+1), q2 wrong (-0.25), rest skipped
    await screen.findByRole("timer");
    await user.click(screen.getByLabelText("Shimla"));
    await user.click(screen.getByRole("button", { name: "Save & next" }));
    await user.click(screen.getByLabelText("1948"));
    expect(
      screen.getByRole("button", { name: "Question 2, answered" }),
    ).toBeInTheDocument();

    await user.click(
      within(screen.getByRole("banner")).getByRole("button", {
        name: "Submit",
      }),
    );
    const dialog = screen.getByRole("dialog", { name: "Submit test?" });
    expect(dialog).toHaveTextContent("You answered 2 of 5 questions");
    await user.click(within(dialog).getByRole("button", { name: "Submit" }));

    // result
    await screen.findByRole("heading", { name: "Result: HP GK Sectional 1" });
    expect(
      screen.getByRole("region", { name: "Score summary" }),
    ).toHaveTextContent("0.75 / 5");
    expect(router.state.location.pathname).toMatch(/^\/results\//);

    await user.click(screen.getByRole("button", { name: "Wrong" }));
    expect(
      screen
        .getAllByRole("listitem")
        .filter((li) => li.textContent?.includes("Explanation")),
    ).toHaveLength(1);
    expect(screen.getByText(/18th state of India/)).toBeInTheDocument();

    // dashboard shows the recent result
    await user.click(screen.getByRole("link", { name: "Dashboard" }));
    expect(
      await screen.findByRole("link", {
        name: "View result of HP GK Sectional 1",
      }),
    ).toBeInTheDocument();
  });
});

describe("admin question bank", () => {
  it("filters and pages through questions", async () => {
    const user = userEvent.setup();
    const { router } = renderApp("/admin/questions");
    await logIn(user, "admin@rozabhyas.in");

    expect(await screen.findByText("Showing 1–10 of 56")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(await screen.findByText("Showing 11–20 of 56")).toBeInTheDocument();
    expect(router.state.location.search).toBe("?page=2");

    await user.selectOptions(screen.getByLabelText("Subject"), "HP GK");
    expect(await screen.findByText("Showing 1–5 of 5")).toBeInTheDocument();
    expect(router.state.location.search).toBe("?subject=HP+GK");

    await user.type(screen.getByLabelText("Search questions"), "capital");
    expect(await screen.findByText("Showing 1–1 of 1")).toBeInTheDocument();
    expect(
      screen.getByText("Which city is the capital of Himachal Pradesh?"),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search questions"), "zzz");
    expect(
      await screen.findByText("No questions match these filters"),
    ).toBeInTheDocument();
  });

  it("keeps students out", async () => {
    const user = userEvent.setup();
    renderApp("/admin/questions");
    await logIn(user, "student@example.com");
    // not an admin and not onboarded yet, ends up on onboarding
    expect(
      await screen.findByRole("heading", { name: "Set up your preparation" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Question bank" }),
    ).not.toBeInTheDocument();
  });
});
