import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/api/client";
import { userSchema, type OnboardingRequest } from "@/api/contracts";
import { useAuthStore } from "@/features/auth/authStore";

export const saveOnboarding = (body: OnboardingRequest) =>
  request("/onboarding", userSchema, { method: "POST", body });

export function useSaveOnboarding() {
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveOnboarding,
    onSuccess: (user) => {
      setUser(user);
      return queryClient.invalidateQueries({ queryKey: ["mocks"] });
    },
  });
}
