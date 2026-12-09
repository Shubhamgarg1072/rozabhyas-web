import { delay, http, HttpResponse } from "msw";
import {
  loginRequestSchema,
  onboardingRequestSchema,
  submitMockRequestSchema,
  type AdminQuestion,
  type MockResult,
  type MockSummary,
  type StartMockResponse,
  type User,
} from "@/api/contracts";
import { exams, mocks, questions, type MockRecord } from "./data";
import { createDb, type Db, type Session } from "./db";

const ok = (data: unknown, status = 200) =>
  HttpResponse.json({ data }, { status });
const fail = (status: number, code: string, message: string) =>
  HttpResponse.json({ error: { code, message } }, { status });

const questionById = new Map(questions.map((q) => [q.id, q]));

function examPatternFor(mock: MockRecord) {
  const exam = exams.find((e) => e.id === mock.examId);
  if (!exam) throw new Error(`unknown exam ${mock.examId}`);
  return {
    ...exam.pattern,
    totalQuestions: mock.questionIds.length,
    durationMinutes: mock.durationMinutes,
  };
}

function score(
  session: Session,
  mock: MockRecord,
  answers: { questionId: string; chosen: number | null }[],
): MockResult {
  const pattern = examPatternFor(mock);
  const chosenById = new Map(answers.map((a) => [a.questionId, a.chosen]));
  const sections = new Map<string, MockResult["sections"][number]>();
  const review: MockResult["review"] = [];
  let correct = 0;
  let wrong = 0;

  for (const id of mock.questionIds) {
    const q = questionById.get(id);
    if (!q) continue;
    const chosen = chosenById.get(id) ?? null;
    const section = sections.get(q.subject) ?? {
      subject: q.subject,
      total: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
      score: 0,
    };
    section.total++;
    if (chosen === null) {
      section.skipped++;
    } else if (chosen === q.correctIndex) {
      correct++;
      section.correct++;
      section.score += pattern.marksPerQuestion;
    } else {
      wrong++;
      section.wrong++;
      section.score -= pattern.negativeMarks;
    }
    sections.set(q.subject, section);
    review.push({
      questionId: q.id,
      subject: q.subject,
      text: q.text,
      options: q.options,
      chosen,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    });
  }

  const total = mock.questionIds.length;
  const elapsed = Math.round(
    (Date.now() - Date.parse(session.startedAt)) / 1000,
  );
  return {
    sessionId: session.id,
    mockId: mock.id,
    title: mock.title,
    score: correct * pattern.marksPerQuestion - wrong * pattern.negativeMarks,
    maxScore: total * pattern.marksPerQuestion,
    correct,
    wrong,
    skipped: total - correct - wrong,
    accuracy:
      correct + wrong === 0
        ? 0
        : Math.round((correct / (correct + wrong)) * 100),
    timeTakenSeconds: Math.min(elapsed, pattern.durationMinutes * 60),
    sections: [...sections.values()],
    review,
  };
}

export function createHandlers(
  base: string,
  latencyMs = 0,
  db: Db = createDb(),
) {
  const wait = () => (latencyMs > 0 ? delay(latencyMs) : undefined);

  const currentUser = (request: Request): User | null => {
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");
    const userId = token ? db.state.tokens[token] : undefined;
    return userId ? (db.state.users[userId] ?? null) : null;
  };
  const unauthorized = () =>
    fail(401, "UNAUTHORIZED", "Your session has expired. Please log in again.");

  return [
    http.post(`${base}/auth/login`, async ({ request }) => {
      await wait();
      const parsed = loginRequestSchema.safeParse(await request.json());
      if (!parsed.success) {
        return fail(
          400,
          "VALIDATION_ERROR",
          "Enter a valid email and password.",
        );
      }
      const email = parsed.data.email.toLowerCase();
      let user = Object.values(db.state.users).find((u) => u.email === email);
      if (!user) {
        const local = email.split("@")[0] ?? "student";
        user = {
          id: db.nextId("user"),
          name: local.charAt(0).toUpperCase() + local.slice(1),
          email,
          role: email.startsWith("admin@") ? "admin" : "student",
          primaryExamId: null,
        };
        db.state.users[user.id] = user;
      }
      const token = `${db.nextId("token")}-${crypto.randomUUID()}`;
      db.state.tokens[token] = user.id;
      db.save();
      return ok({ token, user });
    }),

    http.get(`${base}/exams`, async () => {
      await wait();
      return ok(exams);
    }),

    http.post(`${base}/onboarding`, async ({ request }) => {
      await wait();
      const user = currentUser(request);
      if (!user) return unauthorized();
      const parsed = onboardingRequestSchema.safeParse(await request.json());
      const exam = exams.find((e) => e.id === parsed.data?.examId);
      if (!parsed.success || !exam || exam.status !== "active") {
        return fail(
          400,
          "VALIDATION_ERROR",
          "Please choose an available exam.",
        );
      }
      user.primaryExamId = exam.id;
      db.save();
      return ok(user);
    }),

    http.get(`${base}/mocks`, async ({ request }) => {
      await wait();
      const user = currentUser(request);
      if (!user) return unauthorized();
      const examId = new URL(request.url).searchParams.get("examId");
      const sessions = Object.values(db.state.sessions);
      const list: MockSummary[] = mocks
        .filter((m) => !examId || m.examId === examId)
        .map((m) => {
          const last = sessions
            .filter(
              (s) => s.userId === user.id && s.mockId === m.id && s.result,
            )
            .at(-1);
          return {
            id: m.id,
            examId: m.examId,
            title: m.title,
            type: m.type,
            questionCount: m.questionIds.length,
            durationMinutes: m.durationMinutes,
            lastScore: last?.result?.score ?? null,
            lastSessionId: last?.id ?? null,
          };
        });
      return ok(list);
    }),

    http.post(`${base}/mocks/:mockId/start`, async ({ request, params }) => {
      await wait();
      const user = currentUser(request);
      if (!user) return unauthorized();
      const mock = mocks.find((m) => m.id === params.mockId);
      if (!mock)
        return fail(404, "NOT_FOUND", "This mock test does not exist.");

      // resume an unfinished attempt that still has time left (page refresh)
      let session = Object.values(db.state.sessions).find(
        (s) =>
          s.userId === user.id &&
          s.mockId === mock.id &&
          !s.result &&
          Date.parse(s.startedAt) + mock.durationMinutes * 60_000 > Date.now(),
      );
      if (!session) {
        session = {
          id: db.nextId("session"),
          userId: user.id,
          mockId: mock.id,
          startedAt: new Date().toISOString(),
          result: null,
        };
        db.state.sessions[session.id] = session;
        db.save();
      }

      const body: StartMockResponse = {
        sessionId: session.id,
        mockId: mock.id,
        title: mock.title,
        startedAt: session.startedAt,
        pattern: examPatternFor(mock),
        questions: mock.questionIds.flatMap((id) => {
          const q = questionById.get(id);
          return q
            ? [
                {
                  id: q.id,
                  subject: q.subject,
                  text: q.text,
                  options: q.options,
                },
              ]
            : [];
        }),
      };
      return ok(body, 201);
    }),

    http.post(
      `${base}/mocks/sessions/:sessionId/submit`,
      async ({ request, params }) => {
        await wait();
        const user = currentUser(request);
        if (!user) return unauthorized();
        const session = db.state.sessions[String(params.sessionId)];
        if (!session || session.userId !== user.id) {
          return fail(404, "NOT_FOUND", "This attempt does not exist.");
        }
        // submitting twice (e.g. a retry) returns the first result
        if (session.result) return ok(session.result);

        const parsed = submitMockRequestSchema.safeParse(await request.json());
        if (!parsed.success) {
          return fail(400, "VALIDATION_ERROR", "Invalid answers.");
        }
        const mock = mocks.find((m) => m.id === session.mockId);
        if (!mock)
          return fail(404, "NOT_FOUND", "This mock test does not exist.");
        session.result = score(session, mock, parsed.data.answers);
        db.save();
        return ok(session.result);
      },
    ),

    http.get(
      `${base}/mocks/sessions/:sessionId/review`,
      async ({ request, params }) => {
        await wait();
        const user = currentUser(request);
        if (!user) return unauthorized();
        const session = db.state.sessions[String(params.sessionId)];
        if (!session || session.userId !== user.id || !session.result) {
          return fail(404, "NOT_FOUND", "No result found for this attempt.");
        }
        return ok(session.result);
      },
    ),

    http.get(`${base}/admin/questions`, async ({ request }) => {
      await wait();
      const user = currentUser(request);
      if (!user) return unauthorized();
      if (user.role !== "admin") {
        return fail(
          403,
          "FORBIDDEN",
          "Only admins can view the question bank.",
        );
      }
      const params = new URL(request.url).searchParams;
      const search = params.get("search")?.trim().toLowerCase() ?? "";
      const subject = params.get("subject");
      const status = params.get("status");
      const page = Math.max(1, Number(params.get("page")) || 1);
      const pageSize = Math.min(
        50,
        Math.max(1, Number(params.get("pageSize")) || 10),
      );

      const filtered = questions.filter(
        (q) =>
          (!search || q.text.toLowerCase().includes(search)) &&
          (!subject || q.subject === subject) &&
          (!status || q.status === status),
      );
      const items: AdminQuestion[] = filtered
        .slice((page - 1) * pageSize, page * pageSize)
        .map(({ id, subject, text, status, updatedAt }) => ({
          id,
          subject,
          text,
          status,
          updatedAt,
        }));
      return ok({ items, page, pageSize, total: filtered.length });
    }),
  ];
}
