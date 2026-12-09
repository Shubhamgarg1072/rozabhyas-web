import { useCallback, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toErrorMessage } from "@/api/client";
import type { Answer, StartMockResponse } from "@/api/contracts";
import { SkipLink } from "@/app/Layout";
import { Button } from "@/shared/components/Button";
import { ErrorState, PageSkeleton } from "@/shared/components/States";
import { useMockSession, useSubmitMock } from "./api";
import { useAttemptStore, type AnswerState } from "./attemptStore";
import { QuestionCard } from "./QuestionCard";
import { QuestionPalette } from "./QuestionPalette";
import { TimerBar } from "./TimerBar";

const NO_ANSWERS: Record<string, AnswerState> = {};

export default function ExamPage() {
  const { mockId = "" } = useParams();
  const session = useMockSession(mockId);

  return (
    <div className="min-h-svh bg-slate-50">
      <SkipLink />
      {session.isPending ? (
        <main id="main" className="mx-auto max-w-5xl p-4">
          <PageSkeleton />
        </main>
      ) : session.isError ? (
        <main id="main" className="mx-auto max-w-xl space-y-4 p-4">
          <ErrorState
            title="Could not start the test"
            error={session.error}
            onRetry={() => session.refetch()}
          />
          <Link to="/mocks" className="text-blue-700 underline">
            Back to mock tests
          </Link>
        </main>
      ) : (
        <ExamScreen session={session.data} />
      )}
    </div>
  );
}

function ExamScreen({ session }: { session: StartMockResponse }) {
  const { sessionId, questions } = session;
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const attempt = useAttemptStore((s) => s.attempts[sessionId]);
  const choose = useAttemptStore((s) => s.choose);
  const clear = useAttemptStore((s) => s.clear);
  const toggleMark = useAttemptStore((s) => s.toggleMark);
  const goTo = useAttemptStore((s) => s.goTo);
  const submit = useSubmitMock(sessionId);

  const answers = attempt?.answers ?? NO_ANSWERS;
  const current = Math.min(attempt?.current ?? 0, questions.length - 1);
  const question = questions[current];
  const answered = questions.filter(
    (q) => answers[q.id]?.chosen != null,
  ).length;
  const marked = questions.filter((q) => answers[q.id]?.marked).length;
  const onSelect = useCallback(
    (i: number) => goTo(sessionId, i),
    [goTo, sessionId],
  );

  const submitNow = () => {
    if (submit.isPending || submit.isSuccess) return;
    // read from the store directly so the auto-submit never sends stale answers
    const latest =
      useAttemptStore.getState().attempts[sessionId]?.answers ?? {};
    const payload: Answer[] = questions.map((q) => ({
      questionId: q.id,
      chosen: latest[q.id]?.chosen ?? null,
      marked: latest[q.id]?.marked ?? false,
    }));
    submit.mutate(payload, {
      onSuccess: () => navigate(`/results/${sessionId}`, { replace: true }),
    });
  };

  if (submit.isSuccess || !question) {
    return (
      <main id="main" className="p-4" role="status">
        Submitted. Loading your result…
      </main>
    );
  }

  const answer = answers[question.id];
  const isLast = current === questions.length - 1;

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
          <h1 className="min-w-0 flex-1 truncate font-semibold text-slate-900">
            {session.title}
          </h1>
          <TimerBar
            startedAt={session.startedAt}
            durationMinutes={session.pattern.durationMinutes}
            onExpire={submitNow}
          />
          <Button onClick={() => dialogRef.current?.showModal()}>Submit</Button>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto grid max-w-5xl gap-6 px-4 py-4 md:grid-cols-[1fr_16rem]"
      >
        <div className="space-y-4">
          {submit.isError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4"
            >
              <p className="text-red-800">
                Could not submit: {toErrorMessage(submit.error)}
              </p>
              <Button variant="secondary" className="mt-2" onClick={submitNow}>
                Retry submit
              </Button>
            </div>
          )}
          <QuestionCard
            question={question}
            number={current + 1}
            total={questions.length}
            chosen={answer?.chosen ?? null}
            onChoose={(option) => choose(sessionId, question.id, option)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={current === 0}
              onClick={() => goTo(sessionId, current - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              aria-pressed={answer?.marked ?? false}
              onClick={() => toggleMark(sessionId, question.id)}
            >
              {answer?.marked ? "Unmark review" : "Mark for review"}
            </Button>
            <Button
              variant="ghost"
              disabled={answer?.chosen == null}
              onClick={() => clear(sessionId, question.id)}
            >
              Clear
            </Button>
            <Button
              className="ml-auto"
              onClick={() =>
                isLast
                  ? dialogRef.current?.showModal()
                  : goTo(sessionId, current + 1)
              }
            >
              {isLast ? "Save & finish" : "Save & next"}
            </Button>
          </div>
        </div>
        <aside className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="mb-3 text-sm text-slate-600">
            {answered} of {questions.length} answered
          </p>
          <QuestionPalette
            questionIds={questions.map((q) => q.id)}
            answers={answers}
            current={current}
            onSelect={onSelect}
          />
        </aside>
      </main>

      <dialog
        ref={dialogRef}
        aria-labelledby="submit-title"
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl p-5 backdrop:bg-slate-900/50"
      >
        <h2 id="submit-title" className="text-lg font-semibold text-slate-900">
          Submit test?
        </h2>
        <p className="mt-2 text-slate-700">
          You answered {answered} of {questions.length} questions
          {marked > 0 ? ` and ${marked} are marked for review` : ""}. You
          can&apos;t change answers after submitting.
        </p>
        {submit.isError && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {toErrorMessage(submit.error)} Please try again.
          </p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => dialogRef.current?.close()}
          >
            Keep going
          </Button>
          <Button loading={submit.isPending} onClick={submitNow}>
            {submit.isError ? "Retry submit" : "Submit"}
          </Button>
        </div>
      </dialog>
    </>
  );
}
