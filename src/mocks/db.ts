import type { MockResult, User } from "@/api/contracts";

export type Session = {
  id: string;
  userId: string;
  mockId: string;
  startedAt: string;
  result: MockResult | null;
};

type DbState = {
  seq: number;
  users: Record<string, User>;
  tokens: Record<string, string>;
  sessions: Record<string, Session>;
};

export type Db = ReturnType<typeof createDb>;

// with a persistKey (browser) the fake backend survives page reloads
export function createDb(persistKey?: string) {
  const empty: DbState = { seq: 1, users: {}, tokens: {}, sessions: {} };
  let state = empty;
  if (persistKey) {
    try {
      const raw = localStorage.getItem(persistKey);
      if (raw) state = JSON.parse(raw) as DbState;
    } catch {
      state = empty;
    }
  }

  return {
    state,
    nextId(prefix: string) {
      return `${prefix}-${state.seq++}`;
    },
    save() {
      if (persistKey) localStorage.setItem(persistKey, JSON.stringify(state));
    },
  };
}
