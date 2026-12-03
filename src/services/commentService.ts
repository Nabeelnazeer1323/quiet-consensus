/**
 * Mock comment repository. Seed comments + locally posted ones (shared across personas on
 * this device, as a server would). Resonance is per persona. Backend: swap bodies for RPCs.
 */
import { demographicLabel } from "@/domain/demographics";
import { MOCK_COMMENTS } from "@/data/mockComments";
import { personaKey, readJSON, writeJSON } from "@/platform/storage";
import { uuid } from "@/platform/random";
import type { PerspectiveComment } from "@/types/domain";
import type { AnonymousProfile } from "@/types/identity";

const LOCAL_KEY = "comments.local";
const resKey = (pid: string) => personaKey(pid, "resonated");

export const MAX_COMMENT_LENGTH = 280;

export interface CommentWithState extends PerspectiveComment {
  resonatedByMe: boolean;
}

export interface CommentService {
  listComments(questionId: string, profileId: string): Promise<CommentWithState[]>;
  addComment(profile: AnonymousProfile, questionId: string, optionId: string, text: string): Promise<PerspectiveComment>;
  toggleResonance(profileId: string, commentId: string): Promise<void>;
}

export const commentService: CommentService = {
  async listComments(questionId, profileId) {
    const mine = new Set(readJSON<string[]>(resKey(profileId), []));
    const local = readJSON<PerspectiveComment[]>(LOCAL_KEY, []);
    return [...local.filter((c) => c.questionId === questionId).reverse(), ...MOCK_COMMENTS.filter((c) => c.questionId === questionId)].map(
      (c) => ({ ...c, resonance: c.resonance + (mine.has(c.id) ? 1 : 0), resonatedByMe: mine.has(c.id) }),
    );
  },

  async addComment(profile, questionId, optionId, text) {
    const clean = text.trim().slice(0, MAX_COMMENT_LENGTH);
    if (!clean) throw new Error("Empty comment");
    const age = demographicLabel("age_bracket", profile.demographics);
    const c: PerspectiveComment = {
      id: `local-${uuid()}`,
      questionId,
      optionId,
      authorHandle: profile.handle,
      ...(age ? { ageBracket: age } : {}),
      text: clean,
      resonance: 0,
      createdAt: new Date().toISOString(),
    };
    writeJSON(LOCAL_KEY, [...readJSON<PerspectiveComment[]>(LOCAL_KEY, []), c]);
    return c;
  },

  async toggleResonance(profileId, commentId) {
    const set = new Set(readJSON<string[]>(resKey(profileId), []));
    if (set.has(commentId)) set.delete(commentId);
    else set.add(commentId);
    writeJSON(resKey(profileId), [...set]);
  },
};
