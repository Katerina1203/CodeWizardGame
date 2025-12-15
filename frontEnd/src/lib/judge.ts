import type { ProgressUpdate } from "@/store";

const BACKEND_URL = "http://localhost:3000";

export type JudgeStatus =
  | "accepted"
  | "wrong_answer"
  | "runtime_error"
  | "time_limit"
  | "judge_unavailable"
  | "validation_error";

export type JudgeTestResult = {
  name: string;
  passed: boolean;
  message?: string;
};

export type JudgeSubmissionResponse = {
  submissionId: string;
  status: JudgeStatus;
  tests: JudgeTestResult[];
  runtimeMs?: number;
  message?: string;
  stdout?: string;
  stderr?: string;
  truncatedOutput?: boolean;
  progressUpdate?: ProgressUpdate;
};

export async function submitQuestCode(input: {
  questId: string;
  code: string;
  language?: "js";
}): Promise<JudgeSubmissionResponse> {
  const res = await fetch(`${BACKEND_URL}/api/judge/submit`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      questId: input.questId,
      language: input.language ?? "js",
      code: input.code,
    }),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.message ?? data?.error?.message ?? "Submission failed";
    throw new Error(msg);
  }

  return data as JudgeSubmissionResponse;
}

