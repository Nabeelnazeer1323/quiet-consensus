import { queryOptions } from "@tanstack/react-query";
import { questionService } from "./questionService";

export const questionsQuery = queryOptions({
  queryKey: ["questions"],
  queryFn: () => questionService.listQuestions(),
  staleTime: Infinity,
});
