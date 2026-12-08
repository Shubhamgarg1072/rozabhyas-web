import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMockTimer } from "./useMockTimer";

describe("useMockTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("counts down from the server start time, not from mount", () => {
    const startedAt = new Date("2026-12-08T09:59:50Z").toISOString(); // 10s ago
    const { result } = renderHook(() => useMockTimer(startedAt, 30, () => {}));
    expect(result.current).toBe(20);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current).toBe(15);
  });

  it("calls onExpire once when time runs out", () => {
    const onExpire = vi.fn();
    const startedAt = new Date().toISOString();
    const { result } = renderHook(() => useMockTimer(startedAt, 3, onExpire));
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current).toBe(0);
    act(() => vi.advanceTimersByTime(5000));
    expect(onExpire).toHaveBeenCalledOnce();
  });
});
