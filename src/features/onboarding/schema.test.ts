import { describe, expect, it } from "vitest";
import { todayISO } from "@/shared/lib/format";
import {
  onboardingFormSchema,
  toOnboardingRequest,
  type OnboardingForm,
} from "./schema";

const valid: OnboardingForm = {
  examId: "hprca-patwari",
  examDate: "",
  dailyMinutes: "30",
  weakSubjects: ["Maths"],
};

const errorsFor = (values: unknown) => {
  const result = onboardingFormSchema.safeParse(values);
  return result.success
    ? {}
    : Object.fromEntries(
        result.error.issues.map((i) => [i.path[0], i.message]),
      );
};

describe("onboarding schema", () => {
  it("accepts a valid form, with or without a date", () => {
    expect(errorsFor(valid)).toEqual({});
    expect(errorsFor({ ...valid, examDate: todayISO() })).toEqual({});
  });

  it("explains every missing field", () => {
    expect(
      errorsFor({
        examId: "",
        examDate: "",
        dailyMinutes: undefined,
        weakSubjects: [],
      }),
    ).toEqual({
      examId: "Choose the exam you are preparing for",
      dailyMinutes: "Choose how much time you can give daily",
      weakSubjects: "Pick at least one subject",
    });
  });

  it("rejects a past exam date", () => {
    expect(errorsFor({ ...valid, examDate: "2020-01-01" })).toEqual({
      examDate: "Exam date can't be in the past",
    });
  });

  it("maps form values to the api request", () => {
    expect(toOnboardingRequest(valid)).toEqual({
      examId: "hprca-patwari",
      examDate: null,
      dailyMinutes: 30,
      weakSubjects: ["Maths"],
    });
  });
});
