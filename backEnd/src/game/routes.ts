import { Hono } from 'hono'
import { eq, asc } from 'drizzle-orm'
import { db } from '@/db/db'
import { npcs, quests, skillCategories, levels } from '@/db/schema'
import { auth } from '@/lib/auth'
import {
  getUserProgress,
  getUserStats,
  updateStreak,
  initializeUserStats,
  getLevelsWithProgress,
  getLevelWithNpcs,
  initializeUserLevelProgress,
  getCurrentLevel,
  setCurrentLevel,
} from '@/progress/service'

export const gameRoutes = new Hono()

/**
 * GET /api/game/init
 * Returns current level with NPCs, quests, user progress, and stats
 */
gameRoutes.get('/init', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  // Initialize user if logged in
  if (userId) {
    await initializeUserStats(userId)
    await initializeUserLevelProgress(userId)
    await updateStreak(userId)
  }

  // Get current level for user
  const currentLevel = await getCurrentLevel(userId)
  
  if (!currentLevel) {
    return c.json({ error: { code: 'no_levels', message: 'No levels configured' } }, 500)
  }

  // Get level with NPCs and quests
  const levelData = await getLevelWithNpcs(currentLevel.id, userId)

  if (!levelData) {
    return c.json({ error: { code: 'level_error', message: 'Failed to load level' } }, 500)
  }

  // Get user stats
  let stats = {
    totalXp: 0,
    level: 1,
    currentStreak: 0,
  }

  if (userId) {
    const userStatsData = await getUserStats(userId)
    const streakResult = await updateStreak(userId)
    stats = {
      totalXp: userStatsData.totalXp,
      level: userStatsData.level,
      currentStreak: streakResult.currentStreak,
    }
  }

  // Get all levels progress for level selector
  const allLevels = await getLevelsWithProgress(userId)

  // Get NPC base info to merge with level placement
  const npcIds = levelData.npcs.map((n) => n.npcId)
  const npcBaseInfo = npcIds.length > 0
    ? await db.select().from(npcs)
    : []
  const npcBaseMap = new Map(npcBaseInfo.map((n) => [n.id, n]))

  // Build full NPC data
  const npcsWithQuests = levelData.npcs.map((levelNpc) => {
    const baseNpc = npcBaseMap.get(levelNpc.npcId)
    return {
      id: levelNpc.npcId,
      name: baseNpc?.name ?? 'Unknown',
      sprite: baseNpc?.sprite ?? 'hero',
      description: baseNpc?.description,
      location: levelNpc.position,
      dialog: baseNpc?.dialogJson,
      quests: levelNpc.quests,
    }
  })

  return c.json({
    currentLevel: {
      id: levelData.id,
      name: levelData.name,
      mapId: levelData.mapId,
      order: levelData.order,
      description: levelData.description,
      status: levelData.status,
      questsCompleted: levelData.questsCompleted,
      totalQuests: levelData.totalQuests,
    },
    npcs: npcsWithQuests,
    userStats: stats,
    levelProgress: {
      currentLevelOrder: levelData.order,
      totalLevels: allLevels.length,
      levels: allLevels.map((l) => ({
        id: l.id,
        name: l.name,
        order: l.order,
        status: l.status,
        questsCompleted: l.questsCompleted,
        totalQuests: l.totalQuests,
      })),
    },
    isAuthenticated: !!userId,
  })
})

/**
 * GET /api/game/levels
 * Returns all levels with unlock status
 */
gameRoutes.get('/levels', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  const allLevels = await getLevelsWithProgress(userId)

  return c.json({
    levels: allLevels.map((l) => ({
      id: l.id,
      name: l.name,
      mapId: l.mapId,
      order: l.order,
      description: l.description,
      xpReward: l.xpReward,
      status: l.status,
      questsCompleted: l.questsCompleted,
      totalQuests: l.totalQuests,
    })),
  })
})

/**
 * GET /api/game/levels/:id
 * Returns a specific level with NPCs and quests
 */
gameRoutes.get('/levels/:id', async (c) => {
  const levelId = c.req.param('id')
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  const levelData = await getLevelWithNpcs(levelId, userId)

  if (!levelData) {
    return c.json({ error: { code: 'not_found', message: 'Level not found' } }, 404)
  }

  // Check if level is locked
  if (levelData.status === 'locked' && userId) {
    return c.json({ error: { code: 'locked', message: 'Level is locked' } }, 403)
  }

  // Get NPC base info
  const npcIds = levelData.npcs.map((n) => n.npcId)
  const npcBaseInfo = npcIds.length > 0
    ? await db.select().from(npcs)
    : []
  const npcBaseMap = new Map(npcBaseInfo.map((n) => [n.id, n]))

  const npcsWithQuests = levelData.npcs.map((levelNpc) => {
    const baseNpc = npcBaseMap.get(levelNpc.npcId)
    return {
      id: levelNpc.npcId,
      name: baseNpc?.name ?? 'Unknown',
      sprite: baseNpc?.sprite ?? 'hero',
      description: baseNpc?.description,
      location: levelNpc.position,
      dialog: baseNpc?.dialogJson,
      quests: levelNpc.quests,
    }
  })

  return c.json({
    level: {
      id: levelData.id,
      name: levelData.name,
      mapId: levelData.mapId,
      order: levelData.order,
      description: levelData.description,
      xpReward: levelData.xpReward,
      status: levelData.status,
      questsCompleted: levelData.questsCompleted,
      totalQuests: levelData.totalQuests,
    },
    npcs: npcsWithQuests,
  })
})

/**
 * POST /api/game/levels/:id/enter
 * Enter a level (set as current level for gameplay)
 */
gameRoutes.post('/levels/:id/enter', async (c) => {
  const levelId = c.req.param('id')
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  
  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  const userId = session.user.id

  // Check if level exists and is unlocked
  const levelData = await getLevelWithNpcs(levelId, userId)

  if (!levelData) {
    return c.json({ error: { code: 'not_found', message: 'Level not found' } }, 404)
  }

  if (levelData.status === 'locked') {
    return c.json({ error: { code: 'locked', message: 'Level is locked' } }, 403)
  }

  // Save this as the user's current level (persists across sessions)
  await setCurrentLevel(userId, levelId)

  // Get NPC base info
  const npcIds = levelData.npcs.map((n) => n.npcId)
  const npcBaseInfo = npcIds.length > 0
    ? await db.select().from(npcs)
    : []
  const npcBaseMap = new Map(npcBaseInfo.map((n) => [n.id, n]))

  const npcsWithQuests = levelData.npcs.map((levelNpc) => {
    const baseNpc = npcBaseMap.get(levelNpc.npcId)
    return {
      id: levelNpc.npcId,
      name: baseNpc?.name ?? 'Unknown',
      sprite: baseNpc?.sprite ?? 'hero',
      description: baseNpc?.description,
      location: levelNpc.position,
      dialog: baseNpc?.dialogJson,
      quests: levelNpc.quests,
    }
  })

  return c.json({
    level: {
      id: levelData.id,
      name: levelData.name,
      mapId: levelData.mapId,
      order: levelData.order,
      description: levelData.description,
      status: levelData.status,
      questsCompleted: levelData.questsCompleted,
      totalQuests: levelData.totalQuests,
    },
    npcs: npcsWithQuests,
  })
})

/**
 * GET /api/game/quests
 * Returns all quests with their completion status
 */
gameRoutes.get('/quests', async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  // Fetch all quests with skill categories
  const allQuests = await db
    .select({
      id: quests.id,
      name: quests.name,
      description: quests.description,
      starterCode: quests.starterCode,
      xpReward: quests.xpReward,
      difficulty: quests.difficulty,
      skillCategoryId: quests.skillCategoryId,
      skillCategoryName: skillCategories.name,
      skillCategoryIcon: skillCategories.icon,
    })
    .from(quests)
    .leftJoin(skillCategories, eq(quests.skillCategoryId, skillCategories.id))

  // Get user progress if logged in
  let progressMap = new Map<string, { status: string; attempts: number; xpEarned: number }>()
  if (userId) {
    progressMap = await getUserProgress(userId)
  }

  const questsWithProgress = allQuests.map((q) => {
    const progress = progressMap.get(q.id)
    return {
      id: q.id,
      name: q.name,
      description: q.description,
      starterCode: q.starterCode,
      xpReward: q.xpReward,
      difficulty: q.difficulty,
      skillCategory: q.skillCategoryId
        ? {
            id: q.skillCategoryId,
            name: q.skillCategoryName,
            icon: q.skillCategoryIcon,
          }
        : null,
      status: progress?.status ?? 'available',
      attempts: progress?.attempts ?? 0,
      xpEarned: progress?.xpEarned ?? 0,
    }
  })

  return c.json({ quests: questsWithProgress })
})

/**
 * GET /api/game/quests/:id
 * Returns a single quest by ID
 */
gameRoutes.get('/quests/:id', async (c) => {
  const questId = c.req.param('id')
  const session = await auth.api.getSession({ headers: c.req.raw.headers })
  const userId = session?.user?.id ?? null

  const quest = await db
    .select({
      id: quests.id,
      name: quests.name,
      description: quests.description,
      starterCode: quests.starterCode,
      xpReward: quests.xpReward,
      difficulty: quests.difficulty,
      skillCategoryId: quests.skillCategoryId,
      skillCategoryName: skillCategories.name,
    })
    .from(quests)
    .leftJoin(skillCategories, eq(quests.skillCategoryId, skillCategories.id))
    .where(eq(quests.id, questId))
    .limit(1)

  if (!quest[0]) {
    return c.json({ error: { code: 'not_found', message: 'Quest not found' } }, 404)
  }

  let progress = null
  if (userId) {
    const progressMap = await getUserProgress(userId)
    const p = progressMap.get(questId)
    if (p) {
      progress = {
        status: p.status,
        attempts: p.attempts,
        xpEarned: p.xpEarned,
      }
    }
  }

  return c.json({
    ...quest[0],
    skillCategory: quest[0].skillCategoryId
      ? { id: quest[0].skillCategoryId, name: quest[0].skillCategoryName }
      : null,
    progress,
  })
})

/**
 * GET /api/game/skill-categories
 * Returns all skill categories
 */
gameRoutes.get('/skill-categories', async (c) => {
  const categories = await db.select().from(skillCategories)
  return c.json({ categories })
})
