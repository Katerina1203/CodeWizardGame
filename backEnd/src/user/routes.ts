import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { db } from '@/db/db'
import { achievements, user } from '@/db/schema'
import { auth } from '@/lib/auth'
import {
  getUserStats,
  getUserAchievements,
  getLeaderboard,
  updateStreak,
  getUserProgress,
} from '@/progress/service'

export const userRoutes = new Hono()

/**
 * GET /api/user/stats
 * Returns current user's stats and achievements
 */
userRoutes.get('/stats', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const userId = session.user.id
  const stats = await getUserStats(userId)
  const userAchievementsList = await getUserAchievements(userId)

  // Get all achievements for display
  const allAchievements = await db.select().from(achievements)

  // Map achievements with unlock status
  const achievementsWithStatus = allAchievements.map((a) => {
    const unlocked = userAchievementsList.find((ua) => ua.id === a.id)
    return {
      id: a.id,
      name: a.name,
      description: a.description,
      icon: a.icon,
      xpReward: a.xpReward,
      unlocked: !!unlocked,
      unlockedAt: unlocked?.unlockedAt ?? null,
    }
  })

  return c.json({
    stats: {
      totalXp: stats.totalXp,
      level: stats.level,
      questsCompleted: stats.questsCompleted,
      perfectSolutions: stats.perfectSolutions,
      currentStreak: stats.currentStreak,
      longestStreak: stats.longestStreak,
      lastActiveAt: stats.lastActiveAt,
    },
    achievements: achievementsWithStatus,
  })
})

/**
 * GET /api/user/progress
 * Returns user's quest progress list
 */
userRoutes.get('/progress', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const progressMap = await getUserProgress(session.user.id)
  const progress = Array.from(progressMap.entries()).map(([questId, data]) => ({
    questId,
    ...data,
  }))

  return c.json({ progress })
})

/**
 * POST /api/user/streak
 * Update user's streak (called on login/activity)
 */
userRoutes.post('/streak', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const result = await updateStreak(session.user.id)
  return c.json(result)
})

/**
 * GET /api/leaderboard
 * Returns top players by XP
 */
userRoutes.get('/leaderboard', async (c) => {
  const limitParam = c.req.query('limit')
  const limit = limitParam ? Math.min(parseInt(limitParam, 10), 100) : 10

  const leaderboard = await getLeaderboard(limit)

  // Fetch user names for display
  const userIds = leaderboard.map((entry) => entry.userId)
  const users = userIds.length > 0
    ? await db.select({ id: user.id, name: user.name }).from(user)
    : []

  const userMap = new Map(users.map((u) => [u.id, u.name]))

  const leaderboardWithNames = leaderboard.map((entry) => ({
    rank: Number(entry.rank),
    userId: entry.userId,
    name: userMap.get(entry.userId) ?? 'Anonymous',
    totalXp: entry.totalXp,
    level: entry.level,
    questsCompleted: entry.questsCompleted,
  }))

  return c.json({ leaderboard: leaderboardWithNames })
})

/**
 * GET /api/achievements
 * Returns all achievements with user's unlock status
 */
userRoutes.get('/achievements', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  const allAchievements = await db.select().from(achievements)

  let unlockedIds = new Set<string>()
  let unlockedMap = new Map<string, Date>()

  if (userId) {
    const userAchievementsList = await getUserAchievements(userId)
    unlockedIds = new Set(userAchievementsList.map((a) => a.id))
    unlockedMap = new Map(userAchievementsList.map((a) => [a.id, a.unlockedAt]))
  }

  const achievementsWithStatus = allAchievements.map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    icon: a.icon,
    xpReward: a.xpReward,
    unlocked: unlockedIds.has(a.id),
    unlockedAt: unlockedMap.get(a.id) ?? null,
  }))

  return c.json({ achievements: achievementsWithStatus })
})

/**
 * GET /api/user/profile
 * Returns current user's profile including isAdmin and character
 */
userRoutes.get('/profile', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const [userData] = await db
    .select({ 
      character: user.character,
      isAdmin: user.isAdmin,
    })
    .from(user)
    .where(eq(user.id, session.user.id))

  return c.json({ 
    character: userData?.character ?? 'hero',
    isAdmin: userData?.isAdmin ?? false,
  })
})

/**
 * GET /api/user/character
 * Returns current user's selected character
 */
userRoutes.get('/character', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const [userData] = await db
    .select({ character: user.character })
    .from(user)
    .where(eq(user.id, session.user.id))

  return c.json({ character: userData?.character ?? 'hero' })
})

/**
 * PUT /api/user/character
 * Update user's selected character
 */
userRoutes.put('/character', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const body = await c.req.json()
  const { character } = body

  // Validate character value
  const validCharacters = ['hero', 'princess', 'bear-mask-boy', 'girl', 'person', 'witch']
  if (!character || !validCharacters.includes(character)) {
    return c.json({ 
      error: { 
        code: 'invalid_character', 
        message: `Invalid character. Must be one of: ${validCharacters.join(', ')}` 
      } 
    }, 400)
  }

  // Update user's character
  await db
    .update(user)
    .set({ character })
    .where(eq(user.id, session.user.id))

  return c.json({ character, message: 'Character updated successfully' })
})
