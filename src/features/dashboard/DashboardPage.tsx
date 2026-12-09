import { Link } from "react-router";
import type { Exam } from "@/api/contracts";
import { useAuthStore } from "@/features/auth/authStore";
import { useExams } from "@/features/exams/api";
import { useMocks } from "@/features/mock-exam/api";
import { MockCard } from "@/features/mock-exam/MockCard";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState, ErrorState, Skeleton } from "@/shared/components/States";
import { daysUntil, formatDate, formatScore } from "@/shared/lib/format";

function ExamSummary({ exam }: { exam: Exam }) {
  const days = exam.examDate ? daysUntil(exam.examDate) : null;
  const { pattern } = exam;
  return (
    <section
      aria-labelledby="exam-heading"
      className="rounded-xl bg-blue-700 p-4 text-white"
    >
      <h2 id="exam-heading" className="text-lg font-semibold">
        {exam.nameEn}{" "}
        <span lang="hi" className="font-normal text-blue-100">
          ({exam.nameHi})
        </span>
      </h2>
      <p className="mt-1 text-sm text-blue-100">
        {exam.examDate
          ? `Exam on ${formatDate(exam.examDate)}${days !== null && days >= 0 ? ` · ${days} days left` : ""}`
          : "Exam date not announced yet"}
      </p>
      <p className="mt-2 text-sm">
        {pattern.totalQuestions} questions · {pattern.durationMinutes} min · +
        {pattern.marksPerQuestion} / −{pattern.negativeMarks} per question
      </p>
    </section>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const examId = user?.primaryExamId;
  const exams = useExams();
  const mocks = useMocks(examId);
  const exam = exams.data?.find((e) => e.id === examId);
  const recent = mocks.data?.filter((m) => m.lastSessionId !== null) ?? [];

  return (
    <>
      <PageHeader
        title={`Namaste, ${user?.name ?? ""}`}
        description="A little practice every day adds up."
      />
      <div className="space-y-8">
        {exams.isPending ? (
          <Skeleton className="h-28 w-full" />
        ) : exams.isError ? (
          <ErrorState error={exams.error} onRetry={() => exams.refetch()} />
        ) : exam ? (
          <ExamSummary exam={exam} />
        ) : null}

        <section aria-labelledby="mocks-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2
              id="mocks-heading"
              className="text-lg font-semibold text-slate-900"
            >
              Practice now
            </h2>
            <Link
              to="/mocks"
              className="text-sm font-medium text-blue-700 underline"
            >
              All mock tests
            </Link>
          </div>
          {mocks.isPending ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
            </div>
          ) : mocks.isError ? (
            <ErrorState error={mocks.error} onRetry={() => mocks.refetch()} />
          ) : mocks.data.length === 0 ? (
            <EmptyState title="No mock tests yet">
              New tests for your exam are added every week.
            </EmptyState>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {mocks.data.slice(0, 2).map((m) => (
                <MockCard key={m.id} mock={m} />
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="results-heading">
          <h2
            id="results-heading"
            className="mb-3 text-lg font-semibold text-slate-900"
          >
            Recent results
          </h2>
          {mocks.isPending ? (
            <Skeleton className="h-16" />
          ) : mocks.isError ? null : recent.length === 0 ? (
            <EmptyState title="No results yet">
              Take a mock test and your score shows up here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {recent.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-3 p-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">{m.title}</p>
                    <p className="text-sm text-slate-600">
                      Score {formatScore(m.lastScore ?? 0)} /{" "}
                      {m.questionCount * (exam?.pattern.marksPerQuestion ?? 1)}
                    </p>
                  </div>
                  <Link
                    to={`/results/${m.lastSessionId}`}
                    aria-label={`View result of ${m.title}`}
                    className="text-sm font-medium text-blue-700 underline"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
