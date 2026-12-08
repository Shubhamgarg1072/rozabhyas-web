import type {
  Exam,
  ExamPattern,
  QuestionStatus,
  Subject,
} from "@/api/contracts";

export type QuestionRecord = {
  id: string;
  subject: Subject;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  status: QuestionStatus;
  updatedAt: string;
};

export type MockRecord = {
  id: string;
  examId: string;
  title: string;
  type: "full" | "sectional";
  durationMinutes: number;
  questionIds: string[];
};

// demo values, not the official notified pattern
const pattern: ExamPattern = {
  totalQuestions: 100,
  durationMinutes: 120,
  marksPerQuestion: 1,
  negativeMarks: 0.25,
};

const allSubjects: Subject[] = [
  "HP GK",
  "General Knowledge",
  "Reasoning",
  "Maths",
  "English",
  "Hindi",
  "Computer",
];

export const exams: Exam[] = [
  {
    id: "hprca-patwari",
    slug: "patwari",
    nameEn: "HPRCA Patwari",
    nameHi: "एचपीआरसीए पटवारी",
    board: "HPRCA",
    status: "active",
    examDate: "2027-03-14",
    subjects: allSubjects,
    pattern,
  },
  {
    id: "hprca-clerk",
    slug: "clerk",
    nameEn: "HPRCA Clerk",
    nameHi: "एचपीआरसीए क्लर्क",
    board: "HPRCA",
    status: "active",
    examDate: null,
    subjects: allSubjects,
    pattern,
  },
  {
    id: "hprca-joa-it",
    slug: "joa-it",
    nameEn: "HPRCA JOA IT",
    nameHi: "एचपीआरसीए जेओए आईटी",
    board: "HPRCA",
    status: "active",
    examDate: "2027-05-09",
    subjects: allSubjects,
    pattern,
  },
  {
    id: "hprca-joa-accounts",
    slug: "joa-accounts",
    nameEn: "HPRCA JOA Accounts",
    nameHi: "एचपीआरसीए जेओए अकाउंट्स",
    board: "HPRCA",
    status: "coming_soon",
    examDate: null,
    subjects: allSubjects,
    pattern,
  },
];

const BASE_DATE = Date.UTC(2026, 10, 30);
const daysAgo = (n: number) =>
  new Date(BASE_DATE - n * 86_400_000).toISOString();

type Handwritten = Pick<
  QuestionRecord,
  "subject" | "text" | "options" | "correctIndex" | "explanation"
>;

const handwritten: Handwritten[] = [
  {
    subject: "HP GK",
    text: "Which city is the capital of Himachal Pradesh?",
    options: ["Shimla", "Dharamshala", "Mandi", "Kullu"],
    correctIndex: 0,
    explanation:
      "Shimla is the capital. Dharamshala was declared the second (winter) capital in 2017.",
  },
  {
    subject: "HP GK",
    text: "In which year did Himachal Pradesh become a full state?",
    options: ["1948", "1956", "1966", "1971"],
    correctIndex: 3,
    explanation:
      "Himachal Pradesh became the 18th state of India on 25 January 1971.",
  },
  {
    subject: "HP GK",
    text: "How many districts are there in Himachal Pradesh?",
    options: ["10", "11", "12", "14"],
    correctIndex: 2,
    explanation: "Himachal Pradesh has 12 districts.",
  },
  {
    subject: "HP GK",
    text: "Which is the highest peak in Himachal Pradesh?",
    options: ["Deo Tibba", "Reo Purgyil", "Kinner Kailash", "Hanuman Tibba"],
    correctIndex: 1,
    explanation:
      "Reo Purgyil (about 6,816 m) on the Kinnaur border is the highest peak in the state.",
  },
  {
    subject: "HP GK",
    text: "The Bhakra Dam is built on which river?",
    options: ["Beas", "Ravi", "Chenab", "Sutlej"],
    correctIndex: 3,
    explanation:
      "Bhakra Dam is on the Sutlej in Bilaspur district; its reservoir is Gobind Sagar.",
  },
  {
    subject: "General Knowledge",
    text: "Who is known as the chief architect of the Indian Constitution?",
    options: [
      "Jawaharlal Nehru",
      "B. R. Ambedkar",
      "Rajendra Prasad",
      "Sardar Patel",
    ],
    correctIndex: 1,
    explanation:
      "Dr. B. R. Ambedkar chaired the Drafting Committee of the Constituent Assembly.",
  },
  {
    subject: "General Knowledge",
    text: "Which planet is known as the Red Planet?",
    options: ["Venus", "Jupiter", "Mars", "Mercury"],
    correctIndex: 2,
    explanation: "Iron oxide on its surface gives Mars its reddish colour.",
  },
  {
    subject: "General Knowledge",
    text: "Fundamental Duties are listed in which Part of the Constitution?",
    options: ["Part III", "Part IV", "Part IV-A", "Part V"],
    correctIndex: 2,
    explanation:
      "Part IV-A (Article 51A) was added by the 42nd Amendment in 1976.",
  },
  {
    subject: "Reasoning",
    text: "Find the next number: 2, 6, 12, 20, 30, ?",
    options: ["40", "42", "44", "36"],
    correctIndex: 1,
    explanation:
      "The terms are n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, so next is 6×7 = 42.",
  },
  {
    subject: "Reasoning",
    text: "If CAT is written as DBU, how is DOG written?",
    options: ["EPH", "EOH", "DPH", "FPI"],
    correctIndex: 0,
    explanation: "Each letter moves one step forward: D→E, O→P, G→H.",
  },
  {
    subject: "English",
    text: "Choose the synonym of 'abundant'.",
    options: ["Scarce", "Plentiful", "Rare", "Empty"],
    correctIndex: 1,
    explanation: "Abundant means existing in large quantities, i.e. plentiful.",
  },
  {
    subject: "English",
    text: "Choose the correctly spelt word.",
    options: ["Acommodation", "Accomodation", "Accommodation", "Acomodation"],
    correctIndex: 2,
    explanation: "Accommodation has a double 'c' and a double 'm'.",
  },
  {
    subject: "Hindi",
    text: "'सूर्य' का पर्यायवाची शब्द कौन सा है?",
    options: ["चंद्रमा", "दिनकर", "तारा", "धरती"],
    correctIndex: 1,
    explanation: "दिनकर, रवि, भानु और दिवाकर सूर्य के पर्यायवाची हैं।",
  },
  {
    subject: "Hindi",
    text: "'आदर' का विलोम शब्द क्या है?",
    options: ["सम्मान", "अनादर", "प्रेम", "आदरणीय"],
    correctIndex: 1,
    explanation: "'अ' उपसर्ग लगाकर आदर का विलोम अनादर बनता है।",
  },
  {
    subject: "Computer",
    text: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Control Processing Unit",
    ],
    correctIndex: 0,
    explanation:
      "The CPU (Central Processing Unit) executes program instructions.",
  },
  {
    subject: "Computer",
    text: "Which keyboard shortcut copies selected text in Windows?",
    options: ["Ctrl + V", "Ctrl + X", "Ctrl + C", "Ctrl + Z"],
    correctIndex: 2,
    explanation:
      "Ctrl + C copies, Ctrl + X cuts, Ctrl + V pastes and Ctrl + Z undoes.",
  },
];

function mathsQuestion(i: number): Handwritten {
  let text: string;
  let answer: number;
  let explanation: string;
  if (i % 2 === 0) {
    const rate = 5 * ((i % 8) + 1);
    const base = 20 * ((i % 5) + 2);
    answer = (rate * base) / 100;
    text = `What is ${rate}% of ${base}?`;
    explanation = `${rate}% of ${base} = ${rate} × ${base} / 100 = ${answer}.`;
  } else {
    const p = 1000 * ((i % 5) + 1);
    const r = (i % 4) + 5;
    const t = (i % 3) + 2;
    answer = (p * r * t) / 100;
    text = `Find the simple interest on ₹${p} at ${r}% per year for ${t} years.`;
    explanation = `SI = P × R × T / 100 = ${p} × ${r} × ${t} / 100 = ₹${answer}.`;
  }
  const step = Math.max(1, Math.round(answer / 10));
  const wrong = [answer + step, answer + 2 * step, answer + 3 * step];
  const correctIndex = i % 4;
  const values = [...wrong];
  values.splice(correctIndex, 0, answer);
  return {
    subject: "Maths",
    text,
    options: values.map(String),
    correctIndex,
    explanation,
  };
}

const statusFor = (i: number): QuestionStatus =>
  i % 5 === 0 ? "draft" : i % 5 === 1 ? "in_review" : "published";

export const questions: QuestionRecord[] = [
  ...handwritten.map((q, i) => ({
    ...q,
    id: `q-${i + 1}`,
    status: "published" as const,
    updatedAt: daysAgo(i),
  })),
  ...Array.from({ length: 40 }, (_, i) => ({
    ...mathsQuestion(i),
    id: `q-m${i + 1}`,
    status: statusFor(i),
    updatedAt: daysAgo(i + 3),
  })),
];

const hpGkIds = questions.filter((q) => q.subject === "HP GK").map((q) => q.id);
const fullMockIds = [
  ...handwritten.map((_, i) => `q-${i + 1}`),
  ...questions
    .filter((q) => q.subject === "Maths" && q.status === "published")
    .slice(0, 4)
    .map((q) => q.id),
];

export const mocks: MockRecord[] = exams
  .filter((e) => e.status === "active")
  .flatMap((e) => [
    {
      id: `${e.id}-full-1`,
      examId: e.id,
      title: "Demo Full Mock 1",
      type: "full" as const,
      durationMinutes: 20,
      questionIds: fullMockIds,
    },
    {
      id: `${e.id}-hpgk-1`,
      examId: e.id,
      title: "HP GK Sectional 1",
      type: "sectional" as const,
      durationMinutes: 5,
      questionIds: hpGkIds,
    },
  ]);
