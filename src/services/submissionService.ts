/** Question Studio submissions, persona-scoped and kept apart from the curated feed. Backend: swap for RPCs. */
import { uuid } from "@/platform/random";
import { personaKey, readJSON, writeJSON } from "@/platform/storage";
import type { CreateQuestionInput, SubmittedQuestion } from "@/types/submission";

const key = (pid: string) => personaKey(pid, "submissions");

export const submissionService = {
  async list(profileId: string): Promise<SubmittedQuestion[]> {
    return readJSON<SubmittedQuestion[]>(key(profileId), []);
  },
  async submit(profileId: string, input: { template: string; prompt: string; options: [string, string] }): Promise<SubmittedQuestion> {
    const item: SubmittedQuestion = {
      id: uuid(),
      template: input.template,
      prompt: input.prompt.trim(),
      options: [input.options[0].trim(), input.options[1].trim()],
      submittedAt: new Date().toISOString(),
      status: "submitted-for-batch-2",
    };
    writeJSON(key(profileId), [...(await this.list(profileId)), item]);
    return item;
  },
  /** Saves a new question and the creator's answer in one write; refuses without a valid answer. */
  async createWithAnswer(profileId: string, input: CreateQuestionInput): Promise<SubmittedQuestion> {
    const a = input.answerIndex;
    if (a !== 0 && a !== 1) throw new Error("An answer to your own question is required.");
    const now = new Date().toISOString();
    const item: SubmittedQuestion = {
      id: uuid(),
      template: input.template,
      prompt: input.prompt.trim(),
      options: [input.options[0].trim(), input.options[1].trim()],
      submittedAt: now,
      createdAt: now,
      status: "submitted-for-batch-2",
      myAnswer: a,
    };
    writeJSON(key(profileId), [...(await this.list(profileId)), item]);
    return item;
  },
};
