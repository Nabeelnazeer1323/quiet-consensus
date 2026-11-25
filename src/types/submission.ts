export interface SubmittedQuestion {
  id: string;
  template: string;
  prompt: string;
  options: [string, string];
  submittedAt: string;
  status: "submitted-for-batch-2";
}
