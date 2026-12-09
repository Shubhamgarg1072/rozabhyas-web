import { useState } from "react";
import { Link, useParams } from "react-router";
import type { ReviewItem } from "@/api/contracts";
import { buttonClass } from "@/shared/components/buttonStyles";
import { PageHeader } from "@/shared/components/PageHeader";
import {
  EmptyState,
  ErrorState,
  PageSkeleton,
} from "@/shared/components/States";
import { formatDuration, formatScore } from "@/shared/lib/format";
import { useResult } from "./api";
import { TableScroll } from "@/shared/components/TableScroll";

type Filter = "all" | "wrong" | "skipped";
const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "wrong", label: "Wrong" },
  { value: "skipped", label: "Skipped" },
];

const matches = (item: ReviewItem, filter: Filter) =>
  filter === "all" ||
  (filter === "skipped"
    ? item.chosen === null
    : item.chosen !== null && item.chosen !== item.correctIndex);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-xl font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

export default function ResultPage() {
  const { sessionId = "" } = useParams();
  const result = useResult(sessionId);
  const [filter, setFilter] = useState<Filter>("all");

  if (result.isPending) return <PageSkeleton />;
  if (result.isError)
    return <ErrorState error={result.error} onRetry={() => result.refetch()} />;

  const r = result.data;
  const items = r.review.filter((item) => matches(item, filter));

  return (
    <>
      <PageHeader
        title={`Result: ${r.title}`}
        actions={
          <Link to={`/mocks/${r.mockId}`} className={buttonClass("secondary")}>
            Try again
          </Link>
        }
      />
      <section
        aria-label="Score summary"
        className="rounded-xl bg-blue-700 p-4 text-white"
      >
        <p className="text-sm text-blue-100">Your score</p>
        <p className="text-3xl font-bold">
          {formatScore(r.score)}{" "}
          <span className="text-lg font-normal text-blue-100">
            / {formatScore(r.maxScore)}
          </span>
        </p>
      </section>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label="Accuracy" value={`${r.accuracy}%`} />
        <Stat label="Correct" value={String(r.correct)} />
        <Stat label="Wrong" value={String(r.wrong)} />
        <Stat label="Skipped" value={String(r.skipped)} />
        <Stat label="Time taken" value={formatDuration(r.timeTakenSeconds)} />
      </dl>

      <section aria-labelledby="sections-heading" className="mt-8">
        <h2
          id="sections-heading"
          className="mb-3 text-lg font-semibold text-slate-900"
        >
          Subject-wise
        </h2>
        <TableScroll label="Subject-wise scores">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="p-3 font-medium">
                  Subject
                </th>
                <th scope="col" className="p-3 font-medium">
                  Correct
                </th>
                <th scope="col" className="p-3 font-medium">
                  Wrong
                </th>
                <th scope="col" className="p-3 font-medium">
                  Skipped
                </th>
                <th scope="col" className="p-3 font-medium">
                  Score
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {r.sections.map((s) => (
                <tr key={s.subject}>
                  <th scope="row" className="p-3 font-medium text-slate-900">
                    {s.subject}
                  </th>
                  <td className="p-3">{s.correct}</td>
                  <td className="p-3">{s.wrong}</td>
                  <td className="p-3">{s.skipped}</td>
                  <td className="p-3">
                    {formatScore(s.score)} / {s.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </section>

      <section aria-labelledby="review-heading" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="review-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Review answers
          </h2>
          <div
            role="group"
            aria-label="Filter questions"
            className="flex gap-1"
          >
            {filters.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`min-h-11 rounded-lg px-3 text-sm font-medium ${filter === f.value ? "bg-blue-700 text-white" : "bg-white text-slate-700 border border-slate-300"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        {items.length === 0 ? (
          <EmptyState title={`No ${filter} questions`} />
        ) : (
          <ol className="space-y-3">
            {items.map((item) => (
              <li
                key={item.questionId}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-xs text-slate-500">
                  Q{r.review.indexOf(item) + 1} · {item.subject}
                </p>
                <p className="mt-1 font-medium text-slate-900">{item.text}</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {item.options.map((opt, i) => {
                    const correct = i === item.correctIndex;
                    const chosenWrong = i === item.chosen && !correct;
                    return (
                      <li
                        key={i}
                        className={`rounded-md px-2 py-1 ${correct ? "bg-green-50 text-green-800" : chosenWrong ? "bg-red-50 text-red-800" : "text-slate-700"}`}
                      >
                        {opt}
                        {correct && " (correct answer)"}
                        {i === item.chosen && " (your answer)"}
                      </li>
                    );
                  })}
                </ul>
                {item.chosen === null && (
                  <p className="mt-2 text-sm text-slate-500">
                    You skipped this question.
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-medium">Explanation:</span>{" "}
                  {item.explanation}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
