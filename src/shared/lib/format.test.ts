import { describe, expect, it } from "vitest";
import {
  daysUntil,
  formatClock,
  formatDate,
  formatDuration,
  formatScore,
  todayISO,
} from "./format";

describe("formatters", () => {
  it("formatClock", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(3725)).toBe("1:02:05");
    expect(formatClock(-5)).toBe("00:00");
  });

  it("formatDuration", () => {
    expect(formatDuration(42)).toBe("42s");
    expect(formatDuration(125)).toBe("2m 5s");
  });

  it("formatScore trims float noise and trailing zeros", () => {
    expect(formatScore(0.75)).toBe("0.75");
    expect(formatScore(5)).toBe("5");
    expect(formatScore(0.1 + 0.2)).toBe("0.3");
    expect(formatScore(-0.5)).toBe("-0.5");
  });

  it("formatDate keeps the calendar day", () => {
    expect(formatDate("2027-03-14")).toBe("14 Mar 2027");
  });

  it("todayISO and daysUntil", () => {
    const now = new Date(2026, 11, 8, 23, 30);
    expect(todayISO(now)).toBe("2026-12-08");
    expect(daysUntil("2026-12-18", now)).toBe(10);
    expect(daysUntil("2026-12-08", now)).toBe(0);
  });
});
