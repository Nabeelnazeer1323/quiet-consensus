/** Mock comment repository (read side). Composer/resonance writes arrive in Phase 7. */
import { MOCK_COMMENTS } from "@/data/mockComments";
import type { PerspectiveComment } from "@/types/domain";

export interface CommentService {
  listComments(questionId: string): Promise<PerspectiveComment[]>;
}

export const commentService: CommentService = {
  async listComments(questionId) {
    return MOCK_COMMENTS.filter((c) => c.questionId === questionId);
  },
};
