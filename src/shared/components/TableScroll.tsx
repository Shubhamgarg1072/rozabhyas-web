import type { ReactNode } from "react";

type Props = {
  label: string;
  className?: string;
  children: ReactNode;
};

// tables scroll sideways on small screens; tabIndex and a label let keyboard users scroll them too
export function TableScroll({ label, className = "", children }: Props) {
  return (
    <div
      role="region"
      aria-label={label}
      // a scrollable region must be focusable so keyboard users can scroll it (axe: scrollable-region-focusable)
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`overflow-x-auto rounded-xl border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${className}`}
    >
      {children}
    </div>
  );
}
