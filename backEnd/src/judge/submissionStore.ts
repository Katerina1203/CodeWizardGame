import type { JudgeSubmissionResponse } from './types'

// In-memory store for development. Replaced by DB persistence later.
const store = new Map<string, JudgeSubmissionResponse>()

export function putSubmission(res: JudgeSubmissionResponse): void {
  store.set(res.submissionId, res)
}

export function getSubmission(submissionId: string): JudgeSubmissionResponse | null {
  return store.get(submissionId) ?? null
}

