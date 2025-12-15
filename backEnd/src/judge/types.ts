export type JudgeLanguage = 'js'

export type JudgeSubmitRequest = {
  questId: string
  language: JudgeLanguage
  code: string
}

export type JudgeTestCase = {
  name: string
  args: unknown[]
  expected: unknown
}

export type JudgeQuestDefinition = {
  questId: string
  functionName: string
  timeLimitMs: number
  memoryLimitMb: number
  tests: JudgeTestCase[]
}

export type JudgeTestResult = {
  name: string
  passed: boolean
  message?: string
}

export type JudgeRunResult =
  | {
      status: 'accepted' | 'wrong_answer'
      tests: JudgeTestResult[]
      runtimeMs: number
      stdout?: string
      stderr?: string
      truncatedOutput?: boolean
    }
  | {
      status: 'runtime_error' | 'time_limit' | 'judge_unavailable' | 'validation_error'
      tests: JudgeTestResult[]
      runtimeMs?: number
      message: string
      stdout?: string
      stderr?: string
      truncatedOutput?: boolean
    }

export type ProgressUpdate = {
  questCompleted: boolean
  xpEarned: number
  totalXp: number
  newLevel?: number
  achievementsUnlocked: string[]
  isPerfect: boolean
}

export type JudgeSubmissionResponse = JudgeRunResult & {
  submissionId: string
  progressUpdate?: ProgressUpdate
}

