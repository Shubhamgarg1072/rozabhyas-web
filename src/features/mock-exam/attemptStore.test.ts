import { beforeEach, describe, expect, it } from "vitest";
import { useAttemptStore } from "./attemptStore";

const store = () => useAttemptStore.getState();

describe("attemptStore", () => {
  beforeEach(() => store().reset());

  it("records, clears and marks answers per session", () => {
    store().choose("s1", "q1", 2);
    store().toggleMark("s1", "q1");
    store().choose("s2", "q1", 0);
    expect(store().attempts.s1?.answers.q1).toEqual({
      chosen: 2,
      marked: true,
    });
    expect(store().attempts.s2?.answers.q1).toEqual({
      chosen: 0,
      marked: false,
    });

    store().clear("s1", "q1");
    expect(store().attempts.s1?.answers.q1).toEqual({
      chosen: null,
      marked: true,
    });
  });

  it("tracks the current question", () => {
    store().goTo("s1", 3);
    expect(store().attempts.s1?.current).toBe(3);
  });

  it("persists to localStorage so a refresh keeps answers", () => {
    store().choose("s1", "q1", 1);
    const saved = JSON.parse(
      localStorage.getItem("rozabhyas-attempts") ?? "{}",
    );
    expect(saved.state.attempts.s1.answers.q1.chosen).toBe(1);
  });

  it("finish drops only that session", () => {
    store().choose("s1", "q1", 1);
    store().choose("s2", "q1", 1);
    store().finish("s1");
    expect(store().attempts.s1).toBeUndefined();
    expect(store().attempts.s2).toBeDefined();
  });
});
