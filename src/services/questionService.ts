/** Mock question repository. Phase 2 backend: replace bodies with RPC calls; keep signatures. */
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import type { Question } from "@/types/domain";

export interface QuestionService {
  listQuestions(): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | null>;
}

export const questionService: QuestionService = {
  async listQuestions() {
    return MOCK_QUESTIONS.map((q) => ({ ...q }));
  },
  async getQuestion(id) {
    return MOCK_QUESTIONS.find((q) => q.id === id) ?? null;
  },
};
