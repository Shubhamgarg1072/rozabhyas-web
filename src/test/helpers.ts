import { screen } from "@testing-library/react";
import type userEvent from "@testing-library/user-event";
import { useAuthStore } from "@/features/auth/authStore";

type User = ReturnType<typeof userEvent.setup>;

export async function logIn(user: User, email: string) {
  await user.type(await screen.findByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), "secret123");
  await user.click(screen.getByRole("button", { name: "Log in" }));
}

// skips the onboarding form when a test is about a later screen
export function markOnboarded(examId = "hprca-patwari") {
  const { user } = useAuthStore.getState();
  if (!user) throw new Error("log in first");
  useAuthStore.setState({ user: { ...user, primaryExamId: examId } });
}
