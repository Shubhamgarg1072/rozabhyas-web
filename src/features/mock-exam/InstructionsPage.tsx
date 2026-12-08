import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuthStore } from "@/features/auth/authStore";
import { useExams } from "@/features/exams/api";
import { Button } from "@/shared/components/Button";
import { PageHeader } from "@/shared/components/PageHeader";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
} from "@/shared/components/States";
import { useMocks } from "./api";

export default function InstructionsPage() {
  const { mockId = "" } = useParams();
  const examId = useAuthStore((s) => s.user?.primaryExamId);
  const mocks = useMocks(examId);
  const exams = useExams();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  if (mocks.isPending || exams.isPending) return <PageSkeleton />;
  if (mocks.isError)
    return <ErrorState error={mocks.error} onRetry={() => mocks.refetch()} />;
  if (exams.isError)
    return <ErrorState error={exams.error} onRetry={() => exams.refetch()} />;

  const mock = mocks.data.find((m) => m.id === mockId);
  const pattern = exams.data.find((e) => e.id === examId)?.pattern;
  if (!mock || !pattern) {
    return (
      <EmptyState title="Mock test not found">
        <Link to="/mocks" className="text-blue-700 underline">
          See all mock tests
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        title={mock.title}
        description="Read the instructions before you start."
      />
      <ul className="list-disc space-y-2 rounded-xl border border-slate-200 bg-white p-4 pl-8 text-slate-700">
        <li>
          {mock.questionCount} questions, {mock.durationMinutes} minutes.
        </li>
        <li>
          +{pattern.marksPerQuestion} for a correct answer, −
          {pattern.negativeMarks} for a wrong one. Skipped questions get 0.
        </li>
        <li>
          The timer keeps running if you leave or refresh. The test submits
          itself when time is up.
        </li>
        <li>Your answers are saved on this device as you go.</li>
        <li>Use “Mark for review” to come back to a question later.</li>
      </ul>
      <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={ready}
          onChange={(e) => setReady(e.target.checked)}
          className="size-5 accent-blue-700"
        />
        <span>I have read the instructions and I&apos;m ready</span>
      </label>
      <Button
        className="mt-4 w-full sm:w-auto"
        disabled={!ready}
        onClick={() => navigate(`/mocks/${mock.id}/attempt`)}
      >
        Start test
      </Button>
    </div>
  );
}
