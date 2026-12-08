import { useQuery } from "@tanstack/react-query";
import { request } from "@/api/client";
import { examSchema } from "@/api/contracts";

export const getExams = () => request("/exams", examSchema.array());

export function useExams() {
  // exam list barely changes, no need to refetch during a session
  return useQuery({
    queryKey: ["exams"],
    queryFn: getExams,
    staleTime: Infinity,
  });
}
