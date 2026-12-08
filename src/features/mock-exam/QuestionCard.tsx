import type { MockQuestion } from "@/api/contracts";

type Props = {
  question: MockQuestion;
  number: number;
  total: number;
  chosen: number | null;
  onChoose: (option: number) => void;
};

export function QuestionCard({
  question,
  number,
  total,
  chosen,
  onChoose,
}: Props) {
  return (
    <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
      <legend className="sr-only">
        Question {number} of {total}
      </legend>
      <p className="text-sm text-slate-500" aria-hidden="true">
        Question {number} of {total} · {question.subject}
      </p>
      <p className="mt-2 text-lg font-medium text-slate-900">{question.text}</p>
      <div className="mt-4 space-y-2">
        {question.options.map((option, i) => (
          <label
            key={i}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 has-checked:border-blue-700 has-checked:bg-blue-50 has-focus-visible:outline-2 has-focus-visible:outline-blue-700"
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              checked={chosen === i}
              onChange={() => onChoose(i)}
              className="size-4 accent-blue-700"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
