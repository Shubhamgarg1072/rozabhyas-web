import { useQuery } from "@tanstack/react-query";
import { request } from "@/api/client";
import { mockSummarySchema } from "@/api/contracts";

export const mockKeys = {
  list: (examId: string) => ["mocks", examId] as const,
};

export const getMocks = (examId: string) =>
  request(
    `/mocks?examId=${encodeURIComponent(examId)}`,
    mockSummarySchema.array(),
  );

export function useMocks(examId: string | null | undefined) {
  return useQuery({
    queryKey: mockKeys.list(examId ?? ""),
    queryFn: () => getMocks(examId!),
    enabled: !!examId,
  });
}
