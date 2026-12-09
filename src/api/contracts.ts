import { z } from "zod";

// Every response from the backend is checked against these schemas,
// so a contract change shows up as an INVALID_RESPONSE error instead of a crash.

export const SUBJECTS = [
  "HP GK",
  "General Knowledge",
  "Reasoning",
  "English",
  "Hindi",
  "Computer",
  "Maths",
] as const;
export const subjectSchema = z.enum(SUBJECTS);
export type Subject = z.infer<typeof subjectSchema>;

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["student", "admin"]),
  primaryExamId: z.string().nullable(),
});
export type User = z.infer<typeof userSchema>;

export const loginRequestSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  token: z.string(),
  user: userSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const examPatternSchema = z.object({
  totalQuestions: z.number().int().positive(),
  durationMinutes: z.number().positive(),
  marksPerQuestion: z.number(),
  negativeMarks: z.number(),
});
export type ExamPattern = z.infer<typeof examPatternSchema>;

export const examSchema = z.object({
  id: z.string(),
  slug: z.string(),
  nameEn: z.string(),
  nameHi: z.string(),
  board: z.string(),
  status: z.enum(["active", "coming_soon"]),
  examDate: z.string().nullable(),
  subjects: z.array(subjectSchema),
  pattern: examPatternSchema,
});
export type Exam = z.infer<typeof examSchema>;

export const DAILY_MINUTES = [10, 20, 30, 60] as const;

export const onboardingRequestSchema = z.object({
  examId: z.string(),
  examDate: z.string().nullable(),
  dailyMinutes: z.literal(DAILY_MINUTES),
  weakSubjects: z.array(subjectSchema),
});
export type OnboardingRequest = z.infer<typeof onboardingRequestSchema>;

export const mockSummarySchema = z.object({
  id: z.string(),
  examId: z.string(),
  title: z.string(),
  type: z.enum(["full", "sectional"]),
  questionCount: z.number().int(),
  durationMinutes: z.number(),
  lastScore: z.number().nullable(),
  lastSessionId: z.string().nullable(),
});
export type MockSummary = z.infer<typeof mockSummarySchema>;

export const mockQuestionSchema = z.object({
  id: z.string(),
  subject: subjectSchema,
  text: z.string(),
  options: z.array(z.string()).min(2),
});
export type MockQuestion = z.infer<typeof mockQuestionSchema>;

// note: no correct answers in here, scoring happens on the server
export const startMockResponseSchema = z.object({
  sessionId: z.string(),
  mockId: z.string(),
  title: z.string(),
  startedAt: z.iso.datetime(),
  pattern: examPatternSchema,
  questions: z.array(mockQuestionSchema),
});
export type StartMockResponse = z.infer<typeof startMockResponseSchema>;

export const answerSchema = z.object({
  questionId: z.string(),
  chosen: z.number().int().nullable(),
  marked: z.boolean(),
});
export type Answer = z.infer<typeof answerSchema>;

export const submitMockRequestSchema = z.object({
  answers: z.array(answerSchema),
});
export type SubmitMockRequest = z.infer<typeof submitMockRequestSchema>;

export const sectionResultSchema = z.object({
  subject: subjectSchema,
  total: z.number().int(),
  correct: z.number().int(),
  wrong: z.number().int(),
  skipped: z.number().int(),
  score: z.number(),
});

export const reviewItemSchema = z.object({
  questionId: z.string(),
  subject: subjectSchema,
  text: z.string(),
  options: z.array(z.string()),
  chosen: z.number().int().nullable(),
  correctIndex: z.number().int(),
  explanation: z.string(),
});
export type ReviewItem = z.infer<typeof reviewItemSchema>;

export const mockResultSchema = z.object({
  sessionId: z.string(),
  mockId: z.string(),
  title: z.string(),
  score: z.number(),
  maxScore: z.number(),
  correct: z.number().int(),
  wrong: z.number().int(),
  skipped: z.number().int(),
  accuracy: z.number(),
  timeTakenSeconds: z.number().int(),
  sections: z.array(sectionResultSchema),
  review: z.array(reviewItemSchema),
});
export type MockResult = z.infer<typeof mockResultSchema>;

export const QUESTION_STATUSES = ["published", "draft", "in_review"] as const;
export const questionStatusSchema = z.enum(QUESTION_STATUSES);
export type QuestionStatus = z.infer<typeof questionStatusSchema>;

export const adminQuestionSchema = z.object({
  id: z.string(),
  subject: subjectSchema,
  text: z.string(),
  status: questionStatusSchema,
  updatedAt: z.iso.datetime(),
});
export type AdminQuestion = z.infer<typeof adminQuestionSchema>;

export const adminQuestionPageSchema = z.object({
  items: z.array(adminQuestionSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int(),
});
export type AdminQuestionPage = z.infer<typeof adminQuestionPageSchema>;
