import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/api/client";

const isClientError = (err: unknown) =>
  err instanceof ApiError && err.status >= 400 && err.status < 500;

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // 4xx won't fix itself, only retry network/server errors
        retry: (failureCount, err) => !isClientError(err) && failureCount < 2,
      },
      mutations: { retry: false },
    },
  });
}
