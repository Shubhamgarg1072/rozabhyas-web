import { useEffect, useEffectEvent, useState } from "react";
import { useSearchParams } from "react-router";
import {
  QUESTION_STATUSES,
  SUBJECTS,
  type QuestionStatus,
} from "@/api/contracts";
import { Button } from "@/shared/components/Button";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState, ErrorState, Skeleton } from "@/shared/components/States";
import { TextField } from "@/shared/components/TextField";
import { formatDate } from "@/shared/lib/format";
import { useDebouncedValue } from "@/shared/lib/useDebouncedValue";
import { useAdminQuestions } from "./api";
import { TableScroll } from "@/shared/components/TableScroll";

const PAGE_SIZE = 10;

const statusLabel: Record<QuestionStatus, string> = {
  published: "Published",
  draft: "Draft",
  in_review: "In review",
};
const statusClass: Record<QuestionStatus, string> = {
  published: "bg-green-100 text-green-800",
  draft: "bg-slate-200 text-slate-700",
  in_review: "bg-amber-100 text-amber-800",
};

const selectClass =
  "mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base focus:outline-2 focus:outline-blue-700";

export default function QuestionBankPage() {
  // filters live in the url so they survive refresh and can be shared
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const subject = params.get("subject") ?? "";
  const status = params.get("status") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  const updateParams = (changes: Record<string, string>) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  };

  // push the debounced text into the url (and back to page 1)
  const syncSearch = useEffectEvent((value: string) => {
    if (value !== search) updateParams({ search: value, page: "" });
  });
  useEffect(() => syncSearch(debouncedSearch), [debouncedSearch]);

  const query = useAdminQuestions({
    search,
    subject,
    status,
    page,
    pageSize: PAGE_SIZE,
  });
  const data = query.data;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.pageSize))
    : 1;
  const from = data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0;
  const to = data ? Math.min(data.page * data.pageSize, data.total) : 0;

  return (
    <>
      <PageHeader
        title="Question bank"
        description="Search and review questions across all exams."
      />

      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <TextField
          label="Search questions"
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <div>
          <label
            htmlFor="subject-filter"
            className="block text-sm font-medium text-slate-800"
          >
            Subject
          </label>
          <select
            id="subject-filter"
            className={selectClass}
            value={subject}
            onChange={(e) =>
              updateParams({ subject: e.target.value, page: "" })
            }
          >
            <option value="">All subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="status-filter"
            className="block text-sm font-medium text-slate-800"
          >
            Status
          </label>
          <select
            id="status-filter"
            className={selectClass}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: "" })}
          >
            <option value="">All statuses</option>
            {QUESTION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        {query.isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : data && data.total === 0 ? (
          <EmptyState title="No questions match these filters">
            Try a different search or clear the filters.
          </EmptyState>
        ) : data ? (
          <>
            <p aria-live="polite" className="mb-2 text-sm text-slate-600">
              Showing {from}–{to} of {data.total}
              {query.isFetching && " · updating…"}
            </p>
            <TableScroll
              label="Questions"
              className={query.isPlaceholderData ? "opacity-60" : ""}
            >
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th scope="col" className="p-3 font-medium">
                      ID
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Question
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Subject
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Status
                    </th>
                    <th scope="col" className="p-3 font-medium">
                      Updated
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.items.map((q) => (
                    <tr key={q.id}>
                      <td className="p-3 font-mono text-xs text-slate-500">
                        {q.id}
                      </td>
                      <td className="p-3 text-slate-900">{q.text}</td>
                      <td className="p-3 whitespace-nowrap">{q.subject}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${statusClass[q.status]}`}
                        >
                          {statusLabel[q.status]}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-600">
                        {formatDate(q.updatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
            <nav
              aria-label="Pagination"
              className="mt-3 flex items-center justify-between gap-2"
            >
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => updateParams({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-600">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= totalPages || query.isPlaceholderData}
                onClick={() => updateParams({ page: String(page + 1) })}
              >
                Next
              </Button>
            </nav>
          </>
        ) : null}
      </div>
    </>
  );
}
