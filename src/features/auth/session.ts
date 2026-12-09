import type { QueryClient } from "@tanstack/react-query";
import { configureAuth } from "@/api/client";
import { useAuthStore } from "./authStore";

export function signOut(queryClient: QueryClient) {
  useAuthStore.getState().logout();
  // so the next user on this device never sees cached data
  queryClient.clear();
}

export function connectAuth(queryClient: QueryClient) {
  configureAuth({
    getToken: () => useAuthStore.getState().token,
    onUnauthorized: () => signOut(queryClient),
  });
}
