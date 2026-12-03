/** Mock question repository. Phase 2 backend: replace bodies with RPC calls; keep signatures. */
import { MOCK_QUESTIONS } from "@/data/mockQuestions";
import { sequenceFeed } from "@/domain/feedSequencer";
import type { Question } from "@/types/domain";

const ORDERED = sequenceFeed(MOCK_QUESTIONS);

export interface QuestionService {
  listQuestions(): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | null>;
}

export const questionService: QuestionService = {
  async listQuestions() {
    return ORDERED.map((q) => ({ ...q }));
  },
  async getQuestion(id) {
    return MOCK_QUESTIONS.find((q) => q.id === id) ?? null;
  },
};
