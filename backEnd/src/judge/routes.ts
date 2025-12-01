import { Hono } from 'hono'
import { judgeSubmit } from './service'
import type { JudgeSubmitRequest } from './types'
import { getSubmission } from './submissionStore'
import { auth } from '@/lib/auth'
import { db } from '@/db/db'
import { submissions } from '@/db/schema'
import { eq } from 'drizzle-orm'

export const judgeRoutes = new Hono()

judgeRoutes.post('/submit', async (c) => {
  const requestStartedAt = Date.now()
  let body: JudgeSubmitRequest | null = null
  try {
    body = await c.req.json<JudgeSubmitRequest>()
  } catch {
    return c.json({ error: { code: 'bad_json', message: 'Invalid JSON body.' } }, 400)
  }

  const questId = String((body as any)?.questId ?? '')
  const language = String((body as any)?.language ?? '')
  const code = String((body as any)?.code ?? '')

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

  const result = await judgeSubmit({ questId, language: language as any, code } as JudgeSubmitRequest, actorUserId)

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

judgeRoutes.get('/submission/:id', (c) => {
  const id = c.req.param('id')
  return (async () => {
    try {
      const rows = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1)
      if (rows[0]?.resultJson) return c.json({ submissionId: id, ...(rows[0].resultJson as any) }, 200)
    } catch {
      // fall through
    }

    const submission = getSubmission(id)
    if (!submission) {
      return c.json({ error: { code: 'not_found', message: 'Submission not found.' } }, 404)
    }
    return c.json(submission, 200)
  })()
})

