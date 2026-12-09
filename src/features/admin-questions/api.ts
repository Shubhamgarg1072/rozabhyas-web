import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { request } from "@/api/client";
import { adminQuestionPageSchema } from "@/api/contracts";

export type QuestionFilters = {
  search: string;
  subject: string;
  status: string;
  page: number;
  pageSize: number;
};

export function getAdminQuestions(filters: QuestionFilters) {
  const params = new URLSearchParams({
    page: String(filters.page),
    pageSize: String(filters.pageSize),
  });
  if (filters.search) params.set("search", filters.search);
  if (filters.subject) params.set("subject", filters.subject);
  if (filters.status) params.set("status", filters.status);
  return request(`/admin/questions?${params}`, adminQuestionPageSchema);
}

export function useAdminQuestions(filters: QuestionFilters) {
  return useQuery({
    queryKey: ["admin-questions", filters],
    queryFn: () => getAdminQuestions(filters),
    // keep the old page on screen while the next one loads, no flashing skeleton
    placeholderData: keepPreviousData,
  });
}
