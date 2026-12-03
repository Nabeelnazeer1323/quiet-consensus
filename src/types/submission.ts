export interface SubmittedQuestion {
  id: string;
  template: string;
  prompt: string;
  options: [string, string];
  submittedAt: string;
  status: "submitted-for-batch-2";
  /** Index of the creator's own answer. Absent on records saved before answer-on-create. */
  myAnswer?: 0 | 1;
  /** When the question and its first answer were saved together. */
  createdAt?: string;
}

export interface CreateQuestionInput {
  template: string;
  prompt: string;
  options: [string, string];
  answerIndex: number | null | undefined;
}
