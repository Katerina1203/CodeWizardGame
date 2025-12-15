import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { desc, eq } from 'drizzle-orm'
import type { JudgeQuestDefinition, JudgeRunResult, JudgeSubmitRequest } from './types'
import { getQuestDefinitionFixture } from './fixtures'
import { putSubmission } from './submissionStore'
import { db } from '@/db/db'
import { questTests, quests, submissions } from '@/db/schema'
import { createSemaphore } from './concurrency'
import { updateProgressAfterSubmission, type ProgressUpdateResult } from '@/progress/service'

const MAX_CODE_BYTES = 50_000
const MAX_OUTPUT_BYTES = 64_000
const judgeSemaphore = createSemaphore(8)

const FORBIDDEN_PATTERNS: Array<{ code: string; re: RegExp; message: string }> = [
  // IMPORTANT: do NOT use the `g` flag here. `/.../g` regexes are stateful via `lastIndex`
  // and can cause non-deterministic `.test()` results across submissions.
  { code: 'forbidden_child_process', re: /\bchild_process\b|node:child_process/, message: 'Use of child_process is not allowed.' },
  { code: 'forbidden_fs', re: /\bnode:fs\b|\bfs\b/, message: 'File system access is not allowed.' },
  { code: 'forbidden_process', re: /\bprocess\./, message: 'Process access is not allowed.' },
  { code: 'forbidden_bun', re: /\bBun\./, message: 'Bun host APIs are not allowed in submissions.' },
  { code: 'forbidden_deno', re: /\bDeno\./, message: 'Deno APIs are not allowed in submissions.' },
]

export async function judgeSubmit(
  req: JudgeSubmitRequest,
  actorUserId?: string | null,
): Promise<JudgeRunResult & { submissionId: string }> {
  const submissionId = randomUUID()
  const startedAt = Date.now()

  if (req.language !== 'js') {
    return {
      submissionId,
      status: 'validation_error',
      tests: [],
      message: `Unsupported language: ${req.language}`,
    }
  }

  const codeBytes = Buffer.byteLength(req.code ?? '', 'utf8')
  const codeHash = createHash('sha256').update(req.code ?? '', 'utf8').digest('hex').slice(0, 12)
  if (!req.code || codeBytes === 0) {
    return { submissionId, status: 'validation_error', tests: [], message: 'Code is required.' }
  }
  if (codeBytes > MAX_CODE_BYTES) {
    return {
      submissionId,
      status: 'validation_error',
      tests: [],
      message: `Code is too large (max ${MAX_CODE_BYTES} bytes).`,
    }
  }

  for (const rule of FORBIDDEN_PATTERNS) {
    // Defensive reset in case a future rule accidentally adds `g` or `y`.
    rule.re.lastIndex = 0
    if (rule.re.test(req.code)) {
      console.log('[JUDGE] blocked', { submissionId, questId: req.questId, actorUserId: actorUserId ?? null, rule: rule.code })
      return { submissionId, status: 'validation_error', tests: [], message: rule.message }
    }
  }

  const quest = await loadQuestDefinition(req.questId)
  if (!quest) {
    return { submissionId, status: 'validation_error', tests: [], message: `Unknown questId: ${req.questId}` }
  }

  const dockerAvailable = await isDockerAvailable()
  if (!dockerAvailable) {
    return {
      submissionId,
      status: 'judge_unavailable',
      tests: [],
      message: 'Judge sandbox is unavailable (Docker not found).',
    }
  }

  console.log('[JUDGE] run_start', {
    submissionId,
    questId: req.questId,
    functionName: quest.functionName,
    actorUserId: actorUserId ?? null,
    codeBytes,
    codeHash,
    containsFunctionNameToken: (req.code ?? '').includes(quest.functionName),
  })

  const waitStartedAt = Date.now()
  const release = await judgeSemaphore.acquire()
  const waitMs = Date.now() - waitStartedAt
  if (waitMs > 0) {
    console.log('[JUDGE] queued', { submissionId, waitMs })
  }

  const result = await runInDocker({ submissionId, quest, code: req.code }).finally(release)
  putSubmission(result)
  await persistSubmission({
    submissionId,
    questId: req.questId,
    userId: actorUserId ?? null,
    language: req.language,
    code: req.code,
    result,
  })

  // Update user progress if authenticated
  let progressUpdate: ProgressUpdateResult | null = null
  if (actorUserId && (result.status === 'accepted' || result.status === 'wrong_answer' || result.status === 'runtime_error' || result.status === 'time_limit')) {
    try {
      progressUpdate = await updateProgressAfterSubmission({
        userId: actorUserId,
        questId: req.questId,
        submissionId,
        status: result.status as 'accepted' | 'wrong_answer' | 'runtime_error' | 'time_limit',
      })
    } catch (err) {
      console.error('[JUDGE] progress update failed', { submissionId, err })
    }
  }

  console.log('[JUDGE] run_done', {
    submissionId,
    status: result.status,
    runtimeMs: (result as any).runtimeMs,
    totalMs: Date.now() - startedAt,
    progressUpdate: progressUpdate ? { questCompleted: progressUpdate.questCompleted, xpEarned: progressUpdate.xpEarned } : null,
  })

  // Return result with progress update
  return {
    ...result,
    progressUpdate: progressUpdate ?? undefined,
  }
}

async function loadQuestDefinition(questId: string): Promise<JudgeQuestDefinition | null> {
  // Prefer DB-backed quests/tests; fall back to fixtures for early development.
  try {
    const q = await db
      .select({
        id: quests.id,
        functionName: quests.functionName,
        timeLimitMs: quests.timeLimitMs,
        memoryLimitMb: quests.memoryLimitMb,
      })
      .from(quests)
      .where(eq(quests.id, questId))
      .limit(1)

    if (!q[0]) return getQuestDefinitionFixture(questId)

    const t = await db
      .select({ testsJson: questTests.testsJson })
      .from(questTests)
      .where(eq(questTests.questId, questId))
      .orderBy(desc(questTests.version), desc(questTests.createdAt))
      .limit(1)

    const tests = t[0]?.testsJson
    if (!Array.isArray(tests)) return getQuestDefinitionFixture(questId)

    return {
      questId,
      functionName: q[0].functionName,
      timeLimitMs: q[0].timeLimitMs,
      memoryLimitMb: q[0].memoryLimitMb,
      tests,
    }
  } catch {
    return getQuestDefinitionFixture(questId)
  }
}

async function persistSubmission(opts: {
  submissionId: string
  questId: string
  userId: string | null
  language: string
  code: string
  result: JudgeRunResult
}): Promise<void> {
  try {
    await db.insert(submissions).values({
      id: opts.submissionId,
      questId: opts.questId,
      userId: opts.userId ?? null,
      language: opts.language,
      code: opts.code,
      status: opts.result.status,
      runtimeMs: 'runtimeMs' in opts.result ? (opts.result as any).runtimeMs ?? null : null,
      resultJson: opts.result as any,
    })
  } catch {
    // Best-effort persistence only for now; judge result still returns to client.
  }
}

async function isDockerAvailable(): Promise<boolean> {
  try {
    const proc = Bun.spawn(['docker', 'version'], { stdout: 'ignore', stderr: 'ignore' })
    const exitCode = await proc.exited
    return exitCode === 0
  } catch {
    return false
  }
}

async function isJudgeImageAvailable(image: string): Promise<boolean> {
  try {
    const proc = Bun.spawn(['docker', 'image', 'inspect', image], { stdout: 'ignore', stderr: 'ignore' })
    const exitCode = await proc.exited
    return exitCode === 0
  } catch {
    return false
  }
}

async function runInDocker(opts: {
  submissionId: string
  quest: JudgeQuestDefinition
  code: string
}): Promise<JudgeRunResult & { submissionId: string }> {
  const { submissionId, quest, code } = opts

  const workDir = path.join('/tmp', `kaplay-judge-${submissionId}`)
  await fs.mkdir(workDir, { recursive: true })

  // The sandbox runner imports /work/user.mjs and reads /work/tests.json
  await fs.writeFile(path.join(workDir, 'user.mjs'), normalizeUserModule(code, quest.functionName), 'utf8')
  await fs.writeFile(
    path.join(workDir, 'tests.json'),
    JSON.stringify(
      {
        functionName: quest.functionName,
        tests: quest.tests,
        timeLimitMs: quest.timeLimitMs,
      },
      null,
      2,
    ),
    'utf8',
  )

  const startedAt = Date.now()

  // NOTE: image name is fixed for now; it will be built from backEnd/judge in the next todo.
  const image = 'kaplay-code-mage-judge:latest'
  if (!(await isJudgeImageAvailable(image))) {
    return {
      submissionId,
      status: 'judge_unavailable',
      tests: [],
      message: `Judge image '${image}' not found. Build it with: (cd backEnd && bun run judge:build)`,
    }
  }

  const args = [
    'run',
    '--rm',
    '--network=none',
    '--read-only',
    '--cap-drop=ALL',
    '--security-opt=no-new-privileges',
    '--pids-limit=128',
    '--memory',
    `${quest.memoryLimitMb}m`,
    '--cpus',
    '1',
    '--tmpfs',
    '/tmp:rw,noexec,nosuid,size=64m',
    '-v',
    `${workDir}:/work:ro`,
    image,
  ]

  let stdout = ''
  let stderr = ''
  let timedOut = false

  try {
    const proc = Bun.spawn(['docker', ...args], { stdout: 'pipe', stderr: 'pipe' })

    const killAfterMs = Math.max(100, quest.timeLimitMs + 250)
    const timer = setTimeout(() => {
      timedOut = true
      try {
        proc.kill('SIGKILL')
      } catch {
        // ignore
      }
    }, killAfterMs)

    stdout = await new Response(proc.stdout).text()
    stderr = await new Response(proc.stderr).text()
    const exitCode = await proc.exited
    clearTimeout(timer)

    const runtimeMs = Date.now() - startedAt
    if (timedOut) {
      return {
        submissionId,
        status: 'time_limit',
        tests: [],
        runtimeMs,
        message: 'Time limit exceeded.',
        stdout: truncate(stdout, MAX_OUTPUT_BYTES),
        stderr: truncate(stderr, MAX_OUTPUT_BYTES),
        truncatedOutput: (stdout.length + stderr.length) > MAX_OUTPUT_BYTES,
      }
    }

    const combined = `${stdout}\n${stderr}`
    const parsed = extractJudgeResult(combined)
    if (!parsed) {
      return {
        submissionId,
        status: 'runtime_error',
        tests: [],
        runtimeMs,
        message: `Judge did not produce a result (exit ${exitCode}).`,
        stdout: truncate(stdout, MAX_OUTPUT_BYTES),
        stderr: truncate(stderr, MAX_OUTPUT_BYTES),
        truncatedOutput: (stdout.length + stderr.length) > MAX_OUTPUT_BYTES,
      }
    }

    const finalStdout = truncate(stdout, MAX_OUTPUT_BYTES)
    const finalStderr = truncate(stderr, MAX_OUTPUT_BYTES)
    const truncatedOutput = (stdout.length + stderr.length) > MAX_OUTPUT_BYTES

    return {
      submissionId,
      ...parsed,
      stdout: finalStdout,
      stderr: finalStderr,
      truncatedOutput,
    }
  } catch (err) {
    const runtimeMs = Date.now() - startedAt
    if (timedOut) {
      return {
        submissionId,
        status: 'time_limit',
        tests: [],
        runtimeMs,
        message: 'Time limit exceeded.',
        stdout: truncate(stdout, MAX_OUTPUT_BYTES),
        stderr: truncate(stderr, MAX_OUTPUT_BYTES),
        truncatedOutput: (stdout.length + stderr.length) > MAX_OUTPUT_BYTES,
      }
    }
    return {
      submissionId,
      status: 'runtime_error',
      tests: [],
      runtimeMs,
      message: `Judge failed to execute: ${safeErr(err)}`,
      stdout: truncate(stdout, MAX_OUTPUT_BYTES),
      stderr: truncate(stderr, MAX_OUTPUT_BYTES),
      truncatedOutput: (stdout.length + stderr.length) > MAX_OUTPUT_BYTES,
    }
  } finally {
    // best-effort cleanup
    try {
      await fs.rm(workDir, { recursive: true, force: true })
    } catch {
      // ignore
    }
  }
}

function normalizeUserModule(code: string, functionName: string): string {
  // User submissions currently look like `function sum(a,b){}` (no exports).
  // We wrap it into an ESM module exporting the expected function.
  //
  // NOTE: this is not a security boundary. The Docker sandbox is the security boundary.
  return [
    '/* user submission (normalized) */',
    code,
    '',
    // IMPORTANT: do not redeclare `functionName` here (e.g. `export const sum = ...`),
    // because user code may already declare it and that would be a SyntaxError.
    `export const __judge_export__ = (typeof ${functionName} === 'function') ? ${functionName} : undefined;`,
    '',
  ].join('\n')
}

function extractJudgeResult(output: string): Omit<JudgeRunResult, 'stdout' | 'stderr' | 'truncatedOutput'> | null {
  const marker = '__JUDGE_RESULT__'
  const idx = output.lastIndexOf(marker)
  if (idx === -1) return null

  const jsonPart = output.slice(idx + marker.length).trim()
  try {
    const parsed = JSON.parse(jsonPart) as JudgeRunResult
    // minimal validation
    if (!parsed || typeof parsed !== 'object' || !('status' in parsed)) return null
    return parsed as any
  } catch {
    return null
  }
}

function truncate(s: string, maxBytes: number): string {
  const buf = Buffer.from(s, 'utf8')
  if (buf.byteLength <= maxBytes) return s
  return buf.subarray(0, utf8SafeTruncationEnd(buf, maxBytes)).toString('utf8')
}

/**
 * Returns a safe slice end (<= maxBytes) such that `buf.subarray(0, end)` does not end mid UTF-8 codepoint.
 */
function utf8SafeTruncationEnd(buf: Buffer, maxBytes: number): number {
  let end = Math.min(maxBytes, buf.length)
  if (end <= 0) return 0

  // Find the start byte of the last codepoint within [0, end).
  let start = end - 1
  while (start > 0 && (buf[start] & 0b1100_0000) === 0b1000_0000) start--

  const first = buf[start]

  // Determine expected UTF-8 length from start byte.
  let expectedLen = 1
  if ((first & 0b1000_0000) === 0) expectedLen = 1
  else if ((first & 0b1110_0000) === 0b1100_0000) expectedLen = 2
  else if ((first & 0b1111_0000) === 0b1110_0000) expectedLen = 3
  else if ((first & 0b1111_1000) === 0b1111_0000) expectedLen = 4
  else expectedLen = 1 // invalid start byte; safest is to keep it as a single byte

  // If the last codepoint would extend past the limit, drop it entirely.
  if (start + expectedLen > end) return start

  return end
}

function safeErr(err: unknown): string {
  if (err instanceof Error) return err.message
  return String(err)
}

