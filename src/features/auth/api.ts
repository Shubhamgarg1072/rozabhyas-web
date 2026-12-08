import { useMutation } from "@tanstack/react-query";
import { request } from "@/api/client";
import { loginResponseSchema, type LoginRequest } from "@/api/contracts";
import { useAuthStore } from "./authStore";

export const login = (body: LoginRequest) =>
  request("/auth/login", loginResponseSchema, { method: "POST", body });

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: login,
    onSuccess: ({ token, user }) => setSession(token, user),
  });
}
