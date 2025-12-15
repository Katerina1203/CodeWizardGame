import { Hono } from 'hono'
import { eq, asc } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { db } from '@/db/db'
import {
  user,
  levels,
  npcs,
  quests,
  questTests,
  levelNpcs,
  levelNpcQuests,
  cinematics,
  skillCategories,
  achievements,
} from '@/db/schema'
import { auth } from '@/lib/auth'

export const adminRoutes = new Hono()

// Admin middleware - check isAdmin on all routes
adminRoutes.use('*', async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers })

  if (!session?.user?.id) {
    return c.json({ error: { code: 'unauthorized', message: 'Not logged in' } }, 401)
  }

  // Check if user is admin
  const [userData] = await db
    .select({ isAdmin: user.isAdmin })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1)

  if (!userData?.isAdmin) {
    return c.json({ error: { code: 'forbidden', message: 'Admin access required' } }, 403)
  }

  await next()
})

// ==================== LEVELS ====================

adminRoutes.get('/levels', async (c) => {
  const allLevels = await db
    .select()
    .from(levels)
    .orderBy(asc(levels.order))

  // Get NPC counts for each level
  const levelNpcCounts = await db
    .select({
      levelId: levelNpcs.levelId,
    })
    .from(levelNpcs)

  const countMap = new Map<string, number>()
  levelNpcCounts.forEach((ln) => {
    countMap.set(ln.levelId, (countMap.get(ln.levelId) || 0) + 1)
  })

  const levelsWithCounts = allLevels.map((level) => ({
    ...level,
    npcCount: countMap.get(level.id) || 0,
  }))

  return c.json({ levels: levelsWithCounts })
})

adminRoutes.post('/levels', async (c) => {
  const body = await c.req.json()
  const { id, name, mapId, order, description, xpReward } = body

  const levelId = id || randomUUID()

  await db.insert(levels).values({
    id: levelId,
    name,
    mapId,
    order: order || 1,
    description: description || null,
    xpReward: xpReward || 100,
  })

  return c.json({ id: levelId, message: 'Level created' })
})

adminRoutes.put('/levels/:id', async (c) => {
  const levelId = c.req.param('id')
  const body = await c.req.json()
  const { name, mapId, order, description, xpReward } = body

  await db
    .update(levels)
    .set({
      name,
      mapId,
      order,
      description,
      xpReward,
    })
    .where(eq(levels.id, levelId))

  return c.json({ message: 'Level updated' })
})

adminRoutes.delete('/levels/:id', async (c) => {
  const levelId = c.req.param('id')

  await db.delete(levels).where(eq(levels.id, levelId))

  return c.json({ message: 'Level deleted' })
})

// ==================== NPCs (base definitions) ====================

adminRoutes.get('/npcs', async (c) => {
  const allNpcs = await db.select().from(npcs)
  return c.json({ npcs: allNpcs })
})

adminRoutes.post('/npcs', async (c) => {
  const body = await c.req.json()
  const { id, name, sprite, description, dialogJson } = body

  const npcId = id || randomUUID()

  await db.insert(npcs).values({
    id: npcId,
    name,
    sprite,
    description: description || null,
    dialogJson: dialogJson || null,
  })

  return c.json({ id: npcId, message: 'NPC created' })
})

adminRoutes.put('/npcs/:id', async (c) => {
  const npcId = c.req.param('id')
  const body = await c.req.json()
  const { name, sprite, description, dialogJson } = body

  await db
    .update(npcs)
    .set({ name, sprite, description, dialogJson })
    .where(eq(npcs.id, npcId))

  return c.json({ message: 'NPC updated' })
})

adminRoutes.delete('/npcs/:id', async (c) => {
  const npcId = c.req.param('id')
  await db.delete(npcs).where(eq(npcs.id, npcId))
  return c.json({ message: 'NPC deleted' })
})

// ==================== QUESTS ====================

adminRoutes.get('/quests', async (c) => {
  const allQuests = await db
    .select()
    .from(quests)
    .orderBy(asc(quests.name))

  // Get test counts
  const tests = await db.select().from(questTests)
  const testMap = new Map<string, number>()
  tests.forEach((t) => {
    testMap.set(t.questId, (testMap.get(t.questId) || 0) + 1)
  })

  const questsWithTests = allQuests.map((q) => ({
    ...q,
    testCount: testMap.get(q.id) || 0,
  }))

  return c.json({ quests: questsWithTests })
})

adminRoutes.post('/quests', async (c) => {
  const body = await c.req.json()
  const {
    id,
    name,
    description,
    starterCode,
    functionName,
    constraintsJson,
    timeLimitMs,
    memoryLimitMb,
    xpReward,
    difficulty,
    skillCategoryId,
  } = body

  const questId = id || randomUUID()

  await db.insert(quests).values({
    id: questId,
    name,
    description,
    starterCode: starterCode || null,
    functionName,
    constraintsJson: constraintsJson || null,
    timeLimitMs: timeLimitMs || 2000,
    memoryLimitMb: memoryLimitMb || 256,
    xpReward: xpReward || 100,
    difficulty: difficulty || 'beginner',
    skillCategoryId: skillCategoryId || null,
  })

  return c.json({ id: questId, message: 'Quest created' })
})

adminRoutes.put('/quests/:id', async (c) => {
  const questId = c.req.param('id')
  const body = await c.req.json()

  await db
    .update(quests)
    .set({
      name: body.name,
      description: body.description,
      starterCode: body.starterCode,
      functionName: body.functionName,
      constraintsJson: body.constraintsJson,
      timeLimitMs: body.timeLimitMs,
      memoryLimitMb: body.memoryLimitMb,
      xpReward: body.xpReward,
      difficulty: body.difficulty,
      skillCategoryId: body.skillCategoryId,
    })
    .where(eq(quests.id, questId))

  return c.json({ message: 'Quest updated' })
})

adminRoutes.delete('/quests/:id', async (c) => {
  const questId = c.req.param('id')
  await db.delete(quests).where(eq(quests.id, questId))
  return c.json({ message: 'Quest deleted' })
})

// ==================== QUEST TESTS ====================

adminRoutes.get('/quest-tests/:questId', async (c) => {
  const questId = c.req.param('questId')

  const tests = await db
    .select()
    .from(questTests)
    .where(eq(questTests.questId, questId))

  return c.json({ tests })
})

adminRoutes.post('/quest-tests', async (c) => {
  const body = await c.req.json()
  const { id, questId, version, testsJson } = body

  const testId = id || `${questId}:v${version || 1}`

  await db
    .insert(questTests)
    .values({
      id: testId,
      questId,
      version: version || 1,
      testsJson,
    })
    .onConflictDoUpdate({
      target: questTests.id,
      set: { testsJson, version: version || 1 },
    })

  return c.json({ id: testId, message: 'Quest tests saved' })
})

adminRoutes.delete('/quest-tests/:id', async (c) => {
  const testId = c.req.param('id')
  await db.delete(questTests).where(eq(questTests.id, testId))
  return c.json({ message: 'Quest tests deleted' })
})

// ==================== LEVEL NPCs (NPC placements per level) ====================

adminRoutes.get('/level-npcs/:levelId', async (c) => {
  const levelId = c.req.param('levelId')

  const placements = await db
    .select({
      id: levelNpcs.id,
      levelId: levelNpcs.levelId,
      npcId: levelNpcs.npcId,
      positionX: levelNpcs.positionX,
      positionY: levelNpcs.positionY,
      npcName: npcs.name,
      npcSprite: npcs.sprite,
    })
    .from(levelNpcs)
    .leftJoin(npcs, eq(levelNpcs.npcId, npcs.id))
    .where(eq(levelNpcs.levelId, levelId))

  // Get quests for each level NPC
  const allLevelNpcQuests = await db
    .select({
      id: levelNpcQuests.id,
      levelNpcId: levelNpcQuests.levelNpcId,
      questId: levelNpcQuests.questId,
      dialogText: levelNpcQuests.dialogText,
      order: levelNpcQuests.order,
      questName: quests.name,
    })
    .from(levelNpcQuests)
    .leftJoin(quests, eq(levelNpcQuests.questId, quests.id))

  const questsByLevelNpc = new Map<string, typeof allLevelNpcQuests>()
  allLevelNpcQuests.forEach((lnq) => {
    const arr = questsByLevelNpc.get(lnq.levelNpcId) || []
    arr.push(lnq)
    questsByLevelNpc.set(lnq.levelNpcId, arr)
  })

  const placementsWithQuests = placements.map((p) => ({
    ...p,
    quests: questsByLevelNpc.get(p.id) || [],
  }))

  return c.json({ levelNpcs: placementsWithQuests })
})

adminRoutes.post('/level-npcs', async (c) => {
  const body = await c.req.json()
  const { id, levelId, npcId, positionX, positionY } = body

  const placementId = id || randomUUID()

  await db.insert(levelNpcs).values({
    id: placementId,
    levelId,
    npcId,
    positionX,
    positionY,
  })

  return c.json({ id: placementId, message: 'NPC added to level' })
})

adminRoutes.put('/level-npcs/:id', async (c) => {
  const placementId = c.req.param('id')
  const body = await c.req.json()
  const { positionX, positionY, npcId } = body

  await db
    .update(levelNpcs)
    .set({ positionX, positionY, npcId })
    .where(eq(levelNpcs.id, placementId))

  return c.json({ message: 'Level NPC updated' })
})

adminRoutes.delete('/level-npcs/:id', async (c) => {
  const placementId = c.req.param('id')
  await db.delete(levelNpcs).where(eq(levelNpcs.id, placementId))
  return c.json({ message: 'NPC removed from level' })
})

// ==================== LEVEL NPC QUESTS ====================

adminRoutes.post('/level-npc-quests', async (c) => {
  const body = await c.req.json()
  const { id, levelNpcId, questId, dialogText, order } = body

  const assignmentId = id || randomUUID()

  await db.insert(levelNpcQuests).values({
    id: assignmentId,
    levelNpcId,
    questId,
    dialogText: dialogText || null,
    order: order || 0,
  })

  return c.json({ id: assignmentId, message: 'Quest assigned to NPC' })
})

adminRoutes.put('/level-npc-quests/:id', async (c) => {
  const assignmentId = c.req.param('id')
  const body = await c.req.json()
  const { dialogText, order } = body

  await db
    .update(levelNpcQuests)
    .set({ dialogText, order })
    .where(eq(levelNpcQuests.id, assignmentId))

  return c.json({ message: 'Quest assignment updated' })
})

adminRoutes.delete('/level-npc-quests/:id', async (c) => {
  const assignmentId = c.req.param('id')
  await db.delete(levelNpcQuests).where(eq(levelNpcQuests.id, assignmentId))
  return c.json({ message: 'Quest removed from NPC' })
})

// ==================== CINEMATICS ====================

adminRoutes.get('/cinematics', async (c) => {
  const allCinematics = await db
    .select()
    .from(cinematics)
    .orderBy(asc(cinematics.displayOrder))

  return c.json({ cinematics: allCinematics })
})

adminRoutes.post('/cinematics', async (c) => {
  const body = await c.req.json()
  const { id, name, description, triggerType, triggerLevelId, scriptJson, displayOrder } = body

  const cinematicId = id || randomUUID()

  await db.insert(cinematics).values({
    id: cinematicId,
    name,
    description: description || null,
    triggerType: triggerType || 'manual',
    triggerLevelId: triggerLevelId || null,
    scriptJson: scriptJson || [],
    displayOrder: displayOrder || 0,
  })

  return c.json({ id: cinematicId, message: 'Cinematic created' })
})

adminRoutes.put('/cinematics/:id', async (c) => {
  const cinematicId = c.req.param('id')
  const body = await c.req.json()

  await db
    .update(cinematics)
    .set({
      name: body.name,
      description: body.description,
      triggerType: body.triggerType,
      triggerLevelId: body.triggerLevelId,
      scriptJson: body.scriptJson,
      displayOrder: body.displayOrder,
    })
    .where(eq(cinematics.id, cinematicId))

  return c.json({ message: 'Cinematic updated' })
})

adminRoutes.delete('/cinematics/:id', async (c) => {
  const cinematicId = c.req.param('id')
  await db.delete(cinematics).where(eq(cinematics.id, cinematicId))
  return c.json({ message: 'Cinematic deleted' })
})

// ==================== SKILL CATEGORIES (read-only for now) ====================

adminRoutes.get('/skill-categories', async (c) => {
  const categories = await db.select().from(skillCategories)
  return c.json({ categories })
})

// ==================== ACHIEVEMENTS (read-only for now) ====================

adminRoutes.get('/achievements', async (c) => {
  const allAchievements = await db.select().from(achievements)
  return c.json({ achievements: allAchievements })
})

// ==================== FULL TREE DATA (for admin dashboard) ====================

adminRoutes.get('/tree', async (c) => {
  // Get all levels
  const allLevels = await db.select().from(levels).orderBy(asc(levels.order))

  // Get all level NPCs with NPC info
  const allLevelNpcs = await db
    .select({
      id: levelNpcs.id,
      levelId: levelNpcs.levelId,
      npcId: levelNpcs.npcId,
      positionX: levelNpcs.positionX,
      positionY: levelNpcs.positionY,
      npcName: npcs.name,
      npcSprite: npcs.sprite,
    })
    .from(levelNpcs)
    .leftJoin(npcs, eq(levelNpcs.npcId, npcs.id))

  // Get all level NPC quests with quest info
  const allLevelNpcQuests = await db
    .select({
      id: levelNpcQuests.id,
      levelNpcId: levelNpcQuests.levelNpcId,
      questId: levelNpcQuests.questId,
      dialogText: levelNpcQuests.dialogText,
      order: levelNpcQuests.order,
      questName: quests.name,
    })
    .from(levelNpcQuests)
    .leftJoin(quests, eq(levelNpcQuests.questId, quests.id))

  // Build tree structure
  const tree = allLevels.map((level) => {
    const levelNpcsForLevel = allLevelNpcs.filter((ln) => ln.levelId === level.id)
    const npcTree = levelNpcsForLevel.map((ln) => {
      const questsForNpc = allLevelNpcQuests.filter((lnq) => lnq.levelNpcId === ln.id)
      return {
        ...ln,
        quests: questsForNpc,
      }
    })
    return {
      ...level,
      npcs: npcTree,
    }
  })

  return c.json({ tree })
})
