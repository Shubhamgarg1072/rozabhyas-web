import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AnswerState = { chosen: number | null; marked: boolean };
type Attempt = { answers: Record<string, AnswerState>; current: number };

type AttemptStore = {
  attempts: Record<string, Attempt>;
  choose: (sessionId: string, questionId: string, option: number) => void;
  clear: (sessionId: string, questionId: string) => void;
  toggleMark: (sessionId: string, questionId: string) => void;
  goTo: (sessionId: string, index: number) => void;
  finish: (sessionId: string) => void;
  reset: () => void;
};

const empty: Attempt = { answers: {}, current: 0 };
const noAnswer: AnswerState = { chosen: null, marked: false };

// answers live only on this device until submit, persisted so a refresh doesn't lose them
export const useAttemptStore = create<AttemptStore>()(
  persist(
    (set) => {
      const updateAnswer = (
        sessionId: string,
        questionId: string,
        change: (a: AnswerState) => AnswerState,
      ) =>
        set((s) => {
          const attempt = s.attempts[sessionId] ?? empty;
          const answer = attempt.answers[questionId] ?? noAnswer;
          return {
            attempts: {
              ...s.attempts,
              [sessionId]: {
                ...attempt,
                answers: { ...attempt.answers, [questionId]: change(answer) },
              },
            },
          };
        });

      return {
        attempts: {},
        choose: (sessionId, questionId, option) =>
          updateAnswer(sessionId, questionId, (a) => ({
            ...a,
            chosen: option,
          })),
        clear: (sessionId, questionId) =>
          updateAnswer(sessionId, questionId, (a) => ({ ...a, chosen: null })),
        toggleMark: (sessionId, questionId) =>
          updateAnswer(sessionId, questionId, (a) => ({
            ...a,
            marked: !a.marked,
          })),
        goTo: (sessionId, index) =>
          set((s) => ({
            attempts: {
              ...s.attempts,
              [sessionId]: {
                ...(s.attempts[sessionId] ?? empty),
                current: index,
              },
            },
          })),
        finish: (sessionId) =>
          set((s) => {
            const rest = { ...s.attempts };
            delete rest[sessionId];
            return { attempts: rest };
          }),
        reset: () => set({ attempts: {} }),
      };
    },
    { name: "rozabhyas-attempts" },
  ),
);
