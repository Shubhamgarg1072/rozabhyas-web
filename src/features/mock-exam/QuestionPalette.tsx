import { memo } from "react";
import type { AnswerState } from "./attemptStore";

type Props = {
  questionIds: string[];
  answers: Record<string, AnswerState>;
  current: number;
  onSelect: (index: number) => void;
};

function statusOf(answer: AnswerState | undefined) {
  const answered = answer?.chosen != null;
  if (answer?.marked)
    return answered ? "answered, marked for review" : "marked for review";
  return answered ? "answered" : "not answered";
}

const colours: Record<string, string> = {
  answered: "bg-green-600 text-white border-green-600",
  "not answered": "bg-white text-slate-800 border-slate-300",
  "marked for review": "bg-purple-600 text-white border-purple-600",
  "answered, marked for review":
    "bg-purple-600 text-white border-green-500 border-4",
};

// memo: the parent re-renders on every answer, the grid only needs to when its props change
export const QuestionPalette = memo(function QuestionPalette({
  questionIds,
  answers,
  current,
  onSelect,
}: Props) {
  return (
    <nav aria-label="Question palette">
      <ol className="grid grid-cols-5 gap-2">
        {questionIds.map((id, i) => {
          const status = statusOf(answers[id]);
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-label={`Question ${i + 1}, ${status}`}
                aria-current={i === current ? "step" : undefined}
                className={`size-11 rounded-lg border text-sm font-semibold ${colours[status]} ${i === current ? "ring-2 ring-blue-700 ring-offset-2" : ""}`}
              >
                {i + 1}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 space-y-1 text-xs text-slate-600">
        <li className="flex items-center gap-2">
          <span className="size-3 rounded bg-green-600" aria-hidden="true" />{" "}
          Answered
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded bg-purple-600" aria-hidden="true" />{" "}
          Marked for review
        </li>
        <li className="flex items-center gap-2">
          <span
            className="size-3 rounded border border-slate-300 bg-white"
            aria-hidden="true"
          />{" "}
          Not answered
        </li>
      </ul>
    </nav>
  );
});
