import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { toErrorMessage } from "@/api/client";
import { DAILY_MINUTES } from "@/api/contracts";
import { useExams } from "@/features/exams/api";
import { Button } from "@/shared/components/Button";
import { PageHeader } from "@/shared/components/PageHeader";
import { ErrorState, PageSkeleton } from "@/shared/components/States";
import { TextField } from "@/shared/components/TextField";
import { todayISO } from "@/shared/lib/format";
import { useSaveOnboarding } from "./api";
import {
  onboardingFormSchema,
  toOnboardingRequest,
  type OnboardingForm,
} from "./schema";

const fieldsetClass = "space-y-2";
const legendClass = "mb-2 text-sm font-medium text-slate-800";
const errorClass = "text-sm text-red-700";

export default function OnboardingPage() {
  const exams = useExams();
  const save = useSaveOnboarding();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingFormSchema),
    defaultValues: { examId: "", examDate: "", weakSubjects: [] },
  });
  const examId = useWatch({ control, name: "examId" });

  if (exams.isPending) return <PageSkeleton />;
  if (exams.isError)
    return <ErrorState error={exams.error} onRetry={() => exams.refetch()} />;

  const subjects = exams.data.find((e) => e.id === examId)?.subjects ?? [];
  const onSubmit = handleSubmit((values) =>
    save.mutate(toOnboardingRequest(values), {
      onSuccess: () => navigate("/", { replace: true }),
    }),
  );

  return (
    <div className="max-w-xl">
      <PageHeader
        title="Set up your preparation"
        description="Tell us what you are preparing for. You can change this later."
      />
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <fieldset
          className={fieldsetClass}
          aria-describedby={errors.examId ? "exam-error" : undefined}
        >
          <legend className={legendClass}>
            Which exam are you preparing for?
          </legend>
          {exams.data.map((exam) => {
            const disabled = exam.status !== "active";
            return (
              <label
                key={exam.id}
                className={`flex min-h-11 items-center gap-3 rounded-xl border bg-white p-3 has-checked:border-blue-700 has-checked:bg-blue-50 has-focus-visible:outline-2 has-focus-visible:outline-blue-700 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"} border-slate-200`}
              >
                <input
                  type="radio"
                  value={exam.id}
                  disabled={disabled}
                  className="size-4 accent-blue-700"
                  {...register("examId")}
                />
                <span className="flex-1">
                  <span className="block font-medium text-slate-900">
                    {exam.nameEn}
                  </span>
                  <span className="block text-sm text-slate-600" lang="hi">
                    {exam.nameHi}
                  </span>
                </span>
                {disabled && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Coming soon
                  </span>
                )}
              </label>
            );
          })}
          {errors.examId && (
            <p id="exam-error" className={errorClass}>
              {errors.examId.message}
            </p>
          )}
        </fieldset>

        <TextField
          label="Exam date (optional)"
          hint="Leave empty if the date is not announced yet."
          type="date"
          min={todayISO()}
          error={errors.examDate?.message}
          {...register("examDate")}
        />

        <fieldset
          className={fieldsetClass}
          aria-describedby={errors.dailyMinutes ? "minutes-error" : undefined}
        >
          <legend className={legendClass}>
            How much time can you give daily?
          </legend>
          <div className="grid grid-cols-4 gap-2">
            {DAILY_MINUTES.map((m) => (
              <label
                key={m}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-medium has-checked:border-blue-700 has-checked:bg-blue-50 has-focus-visible:outline-2 has-focus-visible:outline-blue-700"
              >
                <input
                  type="radio"
                  value={String(m)}
                  className="sr-only"
                  {...register("dailyMinutes")}
                />
                {m} min
              </label>
            ))}
          </div>
          {errors.dailyMinutes && (
            <p id="minutes-error" className={errorClass}>
              {errors.dailyMinutes.message}
            </p>
          )}
        </fieldset>

        <fieldset
          className={fieldsetClass}
          aria-describedby={errors.weakSubjects ? "subjects-error" : undefined}
        >
          <legend className={legendClass}>
            Which subjects need more practice?
          </legend>
          {subjects.length === 0 ? (
            <p className="text-sm text-slate-500">
              Choose an exam to see its subjects.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {subjects.map((s) => (
                <label
                  key={s}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <input
                    type="checkbox"
                    value={s}
                    className="size-4 accent-blue-700"
                    {...register("weakSubjects")}
                  />
                  {s}
                </label>
              ))}
            </div>
          )}
          {errors.weakSubjects && (
            <p id="subjects-error" className={errorClass}>
              {errors.weakSubjects.message}
            </p>
          )}
        </fieldset>

        {save.isError && (
          <p role="alert" className={errorClass}>
            {toErrorMessage(save.error)}
          </p>
        )}
        <Button
          type="submit"
          loading={save.isPending}
          className="w-full sm:w-auto"
        >
          Save and continue
        </Button>
      </form>
    </div>
  );
}
