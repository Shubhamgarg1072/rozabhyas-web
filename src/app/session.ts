import type { QueryClient } from "@tanstack/react-query";
import { configureAuth } from "@/api/client";
import { useAttemptStore } from "@/features/mock-exam/attemptStore";
import { useAuthStore } from "@/features/auth/authStore";

// lives in app/ because it spans features: auth and the in-progress exam answers
export function signOut(queryClient: QueryClient) {
  useAuthStore.getState().logout();
  useAttemptStore.getState().reset();
  // so the next user on this device never sees cached data
  queryClient.clear();
}

export function connectAuth(queryClient: QueryClient) {
  configureAuth({
    getToken: () => useAuthStore.getState().token,
    onUnauthorized: () => signOut(queryClient),
  });
}
