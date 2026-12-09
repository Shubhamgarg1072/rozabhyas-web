import { formatClock } from "@/shared/lib/format";
import { useMockTimer } from "./useMockTimer";

type Props = {
  startedAt: string;
  durationMinutes: number;
  onExpire: () => void;
};

// lives in its own component so only this re-renders every second
export function TimerBar({ startedAt, durationMinutes, onExpire }: Props) {
  const left = useMockTimer(startedAt, durationMinutes * 60, onExpire);
  const warning =
    left <= 60 ? "1 minute left" : left <= 300 ? "5 minutes left" : "";

  return (
    <div className="flex items-center gap-2">
      <span
        role="timer"
        aria-label="Time left"
        className={`rounded-lg px-3 py-1 font-mono text-lg font-semibold tabular-nums ${left <= 300 ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-900"}`}
      >
        {formatClock(left)}
      </span>
      {/* text only changes at the two thresholds, so screen readers announce it once each */}
      <span aria-live="polite" className="sr-only">
        {warning}
      </span>
    </div>
  );
}
