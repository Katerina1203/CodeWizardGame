import { Hono } from 'hono'
import { judgeSubmit } from './service'
import type { JudgeLanguage, JudgeSubmitRequest } from './types'
import { auth } from '@/lib/auth'
import { db } from '@/db/db'
import { submissions } from '@/db/schema'
import { eq } from 'drizzle-orm'

const SUPPORTED_LANGUAGES: JudgeLanguage[] = ['js']

function validateSubmitRequest(body: unknown): { success: true; data: JudgeSubmitRequest } | { success: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { success: false, error: 'Request body must be an object.' }
  }

  const { questId, language, code } = body as Record<string, unknown>

  if (typeof questId !== 'string' || questId.trim() === '') {
    return { success: false, error: 'questId is required and must be a non-empty string.' }
  }

  if (typeof language !== 'string' || !SUPPORTED_LANGUAGES.includes(language as JudgeLanguage)) {
    return { success: false, error: `language must be one of: ${SUPPORTED_LANGUAGES.join(', ')}` }
  }

  if (typeof code !== 'string') {
    return { success: false, error: 'code is required and must be a string.' }
  }

  return {
    success: true,
    data: {
      questId: questId.trim(),
      language: language as JudgeLanguage,
      code,
    },
  }
}

export const judgeRoutes = new Hono()

judgeRoutes.post('/submit', async (c) => {
  const requestStartedAt = Date.now()

  let body: unknown
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: { code: 'bad_json', message: 'Invalid JSON body.' } }, 400)
  }

  const validation = validateSubmitRequest(body)
  if (!validation.success) {
    return c.json({ error: { code: 'validation_error', message: validation.error } }, 400)
  }

  const { questId, language, code } = validation.data

  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const actorUserId = session?.user?.id ?? null

  console.log('[JUDGE] submit', {
    questId,
    language,
    codeBytes: Buffer.byteLength(code ?? '', 'utf8'),
    actorUserId,
    ip:
      c.req.raw.headers.get('x-forwarded-for') ??
      c.req.raw.headers.get('x-real-ip') ??
      undefined,
    ua: c.req.raw.headers.get('user-agent') ?? undefined,
  })

  const result = await judgeSubmit({ questId, language, code }, actorUserId)

  const httpStatus =
    result.status === 'accepted'
      ? 200
      : result.status === 'wrong_answer'
        ? 200
        : result.status === 'validation_error'
          ? 400
          : result.status === 'judge_unavailable'
            ? 503
            : result.status === 'time_limit'
              ? 200
              : 200

  console.log('[JUDGE] result', {
    submissionId: result.submissionId,
    status: result.status,
    runtimeMs: (result as any).runtimeMs,
    httpStatus,
    totalMs: Date.now() - requestStartedAt,
    tests: Array.isArray((result as any).tests) ? (result as any).tests.length : 0,
  })

  return c.json(result, httpStatus)
})

judgeRoutes.get('/submission/:id', async (c) => {
  const id = c.req.param('id')

  if (!id || typeof id !== 'string' || id.trim() === '') {
    return c.json({ error: { code: 'validation_error', message: 'Submission ID is required.' } }, 400)
  }

  try {
    const rows = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1)
    if (rows[0]?.resultJson) {
      return c.json({ submissionId: id, ...(rows[0].resultJson as object) }, 200)
    }
    return c.json({ error: { code: 'not_found', message: 'Submission not found.' } }, 404)
  } catch (err) {
    console.error('[JUDGE] Failed to fetch submission:', err)
    return c.json({ error: { code: 'internal_error', message: 'Failed to fetch submission.' } }, 500)
  }
})

