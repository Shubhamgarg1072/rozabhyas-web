import { z } from "zod";
import { subjectSchema, type OnboardingRequest } from "@/api/contracts";
import { todayISO } from "@/shared/lib/format";

export const onboardingFormSchema = z.object({
  examId: z.string().min(1, "Choose the exam you are preparing for"),
  examDate: z
    .string()
    .refine(
      (d) => d === "" || d >= todayISO(),
      "Exam date can't be in the past",
    ),
  dailyMinutes: z.enum(["10", "20", "30", "60"], {
    error: "Choose how much time you can give daily",
  }),
  weakSubjects: z.array(subjectSchema).min(1, "Pick at least one subject"),
});

export type OnboardingForm = z.input<typeof onboardingFormSchema>;

export function toOnboardingRequest(values: OnboardingForm): OnboardingRequest {
  return {
    examId: values.examId,
    examDate: values.examDate || null,
    dailyMinutes: Number(
      values.dailyMinutes,
    ) as OnboardingRequest["dailyMinutes"],
    weakSubjects: values.weakSubjects,
  };
}
