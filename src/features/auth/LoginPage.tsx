import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Navigate, useLocation } from "react-router";
import { toErrorMessage } from "@/api/client";
import { loginRequestSchema, type LoginRequest } from "@/api/contracts";
import { Button } from "@/shared/components/Button";
import { TextField } from "@/shared/components/TextField";
import { useLogin } from "./api";
import { useAuthStore } from "./authStore";

export default function LoginPage() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginRequestSchema),
    defaultValues: { email: "", password: "" },
  });

  // after login (or if already logged in) go back to where the guard sent us from
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return (
      <Navigate
        to={user.role === "admin" ? "/admin/questions" : (from ?? "/")}
        replace
      />
    );
  }

  const onSubmit = handleSubmit((values) => loginMutation.mutate(values));

  return (
    <main
      id="main"
      className="mx-auto flex min-h-svh max-w-sm flex-col justify-center px-4 py-10"
    >
      <p className="text-sm font-semibold tracking-wide text-blue-700 uppercase">
        Rozabhyas
      </p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900">
        Log in to practise
      </h1>
      <p className="mt-1 text-slate-600">
        Free daily practice and mock tests for HP government exams.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        {loginMutation.isError && (
          <p role="alert" className="text-sm text-red-700">
            {toErrorMessage(loginMutation.error)}
          </p>
        )}
        <Button
          type="submit"
          loading={loginMutation.isPending}
          className="w-full"
        >
          Log in
        </Button>
      </form>

      <p className="mt-6 rounded-lg bg-slate-100 p-3 text-xs text-slate-600">
        Demo: any email and a 6+ character password. Use admin@rozabhyas.in to
        open the question bank.
      </p>
    </main>
  );
}
