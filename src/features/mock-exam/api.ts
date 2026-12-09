import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { request } from "@/api/client";
import {
  mockResultSchema,
  mockSummarySchema,
  startMockResponseSchema,
  type Answer,
} from "@/api/contracts";
import { useAttemptStore } from "./attemptStore";

export const mockKeys = {
  list: (examId: string) => ["mocks", examId] as const,
  session: (mockId: string) => ["mock-session", mockId] as const,
  result: (sessionId: string) => ["mock-result", sessionId] as const,
};

export const getMocks = (examId: string) =>
  request(
    `/mocks?examId=${encodeURIComponent(examId)}`,
    mockSummarySchema.array(),
  );

export const startMock = (mockId: string) =>
  request(
    `/mocks/${encodeURIComponent(mockId)}/start`,
    startMockResponseSchema,
    {
      method: "POST",
    },
  );

export const submitMock = (sessionId: string, answers: Answer[]) =>
  request(
    `/mocks/sessions/${encodeURIComponent(sessionId)}/submit`,
    mockResultSchema,
    {
      method: "POST",
      body: { answers },
    },
  );

export const getResult = (sessionId: string) =>
  request(
    `/mocks/sessions/${encodeURIComponent(sessionId)}/review`,
    mockResultSchema,
  );

export function useMocks(examId: string | null | undefined) {
  return useQuery({
    queryKey: mockKeys.list(examId ?? ""),
    queryFn: () => getMocks(examId!),
    enabled: !!examId,
  });
}

// start is a POST but the backend returns the same open session for the same mock,
// so it's safe as a query. gcTime 0 drops it once the exam screen unmounts,
// next visit starts (or resumes) from the server again.
export function useMockSession(mockId: string) {
  return useQuery({
    queryKey: mockKeys.session(mockId),
    queryFn: () => startMock(mockId),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
}

export function useSubmitMock(sessionId: string) {
  const queryClient = useQueryClient();
  const finish = useAttemptStore((s) => s.finish);
  return useMutation({
    mutationFn: (answers: Answer[]) => submitMock(sessionId, answers),
    onSuccess: (result) => {
      queryClient.setQueryData(mockKeys.result(sessionId), result);
      finish(sessionId);
      return queryClient.invalidateQueries({ queryKey: ["mocks"] });
    },
  });
}

export function useResult(sessionId: string) {
  return useQuery({
    queryKey: mockKeys.result(sessionId),
    queryFn: () => getResult(sessionId),
    staleTime: Infinity,
  });
}
