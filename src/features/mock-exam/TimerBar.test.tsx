import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TimerBar } from "./TimerBar";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
});
afterEach(() => vi.useRealTimers());

// started so that `secondsLeft` remain of a 10 minute test
const startedAgo = (secondsLeft: number) =>
  new Date(Date.now() - (600 - secondsLeft) * 1000).toISOString();

it("announces the 5 and 1 minute warnings and expires at zero", () => {
  const onExpire = vi.fn();
  render(
    <TimerBar
      startedAt={startedAgo(301)}
      durationMinutes={10}
      onExpire={onExpire}
    />,
  );
  const timer = screen.getByRole("timer", { name: "Time left" });
  expect(timer).toHaveClass("bg-slate-100");
  expect(screen.queryByText("5 minutes left")).not.toBeInTheDocument();

  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByText("5 minutes left")).toBeInTheDocument();
  expect(timer).toHaveClass("bg-red-100");

  act(() => vi.advanceTimersByTime(240_000));
  expect(screen.getByText("1 minute left")).toBeInTheDocument();
  expect(onExpire).not.toHaveBeenCalled();

  act(() => vi.advanceTimersByTime(60_000));
  expect(timer).toHaveTextContent("00:00");
  expect(onExpire).toHaveBeenCalledOnce();
});
