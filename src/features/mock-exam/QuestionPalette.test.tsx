import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { QuestionPalette } from "./QuestionPalette";

it("labels each question with its status and lets you jump to it", async () => {
  const onSelect = vi.fn();
  render(
    <QuestionPalette
      questionIds={["a", "b", "c", "d"]}
      answers={{
        a: { chosen: 1, marked: false },
        b: { chosen: null, marked: true },
        c: { chosen: 0, marked: true },
      }}
      current={3}
      onSelect={onSelect}
    />,
  );

  expect(
    screen.getByRole("button", { name: "Question 1, answered" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Question 2, marked for review" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", {
      name: "Question 3, answered, marked for review",
    }),
  ).toBeInTheDocument();
  const current = screen.getByRole("button", {
    name: "Question 4, not answered",
  });
  expect(current).toHaveAttribute("aria-current", "step");

  await userEvent.click(screen.getByRole("button", { name: /Question 2/ }));
  expect(onSelect).toHaveBeenCalledWith(1);
});
