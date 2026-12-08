import { useAuthStore } from "@/features/auth/authStore";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState, ErrorState, Skeleton } from "@/shared/components/States";
import { useMocks } from "./api";
import { MockCard } from "./MockCard";

export default function MockListPage() {
  const examId = useAuthStore((s) => s.user?.primaryExamId);
  const mocks = useMocks(examId);

  return (
    <>
      <PageHeader
        title="Mock tests"
        description="Real exam pattern with negative marking."
      />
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
          {mocks.data.map((m) => (
            <MockCard key={m.id} mock={m} />
          ))}
        </ul>
      )}
    </>
  );
}
