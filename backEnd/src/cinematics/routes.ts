import { Hono } from 'hono'
import { eq, and, asc, notInArray } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { db } from '@/db/db'
import { cinematics, userCinematics } from '@/db/schema'
import { auth } from '@/lib/auth'

export const cinematicRoutes = new Hono()

/**
 * GET /api/cinematics
 * Returns all cinematics (for replay menu)
 */
cinematicRoutes.get('/', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  const allCinematics = await db
    .select()
    .from(cinematics)
    .orderBy(asc(cinematics.displayOrder))

  // Get watched status if logged in
  let watchedIds = new Set<string>()
  if (userId) {
    const watched = await db
      .select({ cinematicId: userCinematics.cinematicId })
      .from(userCinematics)
      .where(eq(userCinematics.userId, userId))
    watchedIds = new Set(watched.map(w => w.cinematicId))
  }

  const cinematicsWithStatus = allCinematics.map(c => ({
    id: c.id,
    name: c.name,
    description: c.description,
    triggerType: c.triggerType,
    watched: watchedIds.has(c.id),
    displayOrder: c.displayOrder,
  }))

  return c.json({ cinematics: cinematicsWithStatus })
})

/**
 * GET /api/cinematics/pending
 * Returns cinematics the user hasn't watched yet (for auto-trigger)
 */
cinematicRoutes.get('/pending', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  
  if (!session?.user?.id) {
    return c.json({ pending: [] })
  }

  const userId = session.user.id

  // Get all cinematics user has watched
  const watched = await db
    .select({ cinematicId: userCinematics.cinematicId })
    .from(userCinematics)
    .where(eq(userCinematics.userId, userId))

  const watchedIds = watched.map(w => w.cinematicId)

  // Get unwatched cinematics that should auto-trigger
  let pendingCinematics
  if (watchedIds.length > 0) {
    pendingCinematics = await db
      .select()
      .from(cinematics)
      .where(notInArray(cinematics.id, watchedIds))
      .orderBy(asc(cinematics.displayOrder))
  } else {
    pendingCinematics = await db
      .select()
      .from(cinematics)
      .orderBy(asc(cinematics.displayOrder))
  }

  // Filter to only include auto-trigger types (first_login, level_enter)
  const autoTrigger = pendingCinematics.filter(
    c => c.triggerType === 'first_login' || c.triggerType === 'level_enter'
  )

  return c.json({
    pending: autoTrigger.map(c => ({
      id: c.id,
      name: c.name,
      triggerType: c.triggerType,
      triggerLevelId: c.triggerLevelId,
    })),
  })
})

/**
 * GET /api/cinematics/:id
 * Returns a specific cinematic script
 */
cinematicRoutes.get('/:id', async (c) => {
  const cinematicId = c.req.param('id')

  const [cinematic] = await db
    .select()
    .from(cinematics)
    .where(eq(cinematics.id, cinematicId))
    .limit(1)

  if (!cinematic) {
    return c.json({ error: { code: 'not_found', message: 'Cinematic not found' } }, 404)
  }

  return c.json({
    id: cinematic.id,
    name: cinematic.name,
    description: cinematic.description,
    triggerType: cinematic.triggerType,
    triggerLevelId: cinematic.triggerLevelId,
    script: cinematic.scriptJson,
  })
})

/**
 * POST /api/cinematics/:id/watched
 * Mark a cinematic as watched
 */
cinematicRoutes.post('/:id/watched', async (c) => {
  const cinematicId = c.req.param('id')
  const session = await auth.api.getSession({ headers: c.req.raw.headers })

  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const userId = session.user.id

  // Check if cinematic exists
  const [cinematic] = await db
    .select({ id: cinematics.id })
    .from(cinematics)
    .where(eq(cinematics.id, cinematicId))
    .limit(1)

  if (!cinematic) {
    return c.json({ error: { code: 'not_found', message: 'Cinematic not found' } }, 404)
  }

  // Check if already watched
  const [existing] = await db
    .select()
    .from(userCinematics)
    .where(
      and(
        eq(userCinematics.userId, userId),
        eq(userCinematics.cinematicId, cinematicId)
      )
    )
    .limit(1)

  if (!existing) {
    // Mark as watched
    await db.insert(userCinematics).values({
      id: randomUUID(),
      userId,
      cinematicId,
    })
  }

  return c.json({ success: true, message: 'Marked as watched' })
})
