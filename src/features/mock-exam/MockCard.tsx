import { Link } from "react-router";
import type { MockSummary } from "@/api/contracts";
import { buttonClass } from "@/shared/components/buttonStyles";
import { formatScore } from "@/shared/lib/format";

export function MockCard({ mock }: { mock: MockSummary }) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          {mock.type === "full" ? "Full mock" : "Sectional"}
        </p>
        <h3 className="font-semibold text-slate-900">{mock.title}</h3>
        <p className="text-sm text-slate-600">
          {mock.questionCount} questions · {mock.durationMinutes} min
        </p>
        {mock.lastScore !== null && (
          <p className="mt-1 text-sm text-slate-700">
            Last score: {formatScore(mock.lastScore)}
          </p>
        )}
      </div>
      <Link
        to={`/mocks/${mock.id}`}
        aria-label={`Start ${mock.title}`}
        className={buttonClass("primary", "self-start")}
      >
        Start
      </Link>
    </li>
  );
}
