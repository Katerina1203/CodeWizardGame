import { randomUUID } from 'node:crypto'
import { eq, and, sql, desc, gte, asc } from 'drizzle-orm'
import { db } from '@/db/db'
import {
  userProgress,
  userStats,
  userAchievements,
  achievements,
  quests,
  submissions,
  levels,
  levelNpcs,
  levelNpcQuests,
  userLevelProgress,
  user,
} from '@/db/schema'

// XP required for each level
const XP_PER_LEVEL: Record<number, number> = {
  1: 0,
  2: 100,
  3: 250,
  4: 500,
}

function getXpForLevel(level: number): number {
  if (level <= 4) return XP_PER_LEVEL[level] ?? 0
  // Level 5+: 500 * (level - 3) extra per level
  return 500 + 500 * (level - 4)
}

function getCumulativeXpForLevel(level: number): number {
  let total = 0
  for (let i = 2; i <= level; i++) {
    total += getXpForLevel(i)
  }
  return total
}

export function calculateLevelFromXp(totalXp: number): number {
  let level = 1
  let remaining = totalXp
  while (true) {
    const required = getXpForLevel(level + 1)
    if (remaining < required) break
    remaining -= required
    level++
  }
  return level
}

export type ProgressUpdateResult = {
  questCompleted: boolean
  xpEarned: number
  totalXp: number
  newLevel?: number
  achievementsUnlocked: string[]
  isPerfect: boolean
  levelCompleted?: boolean
  nextLevelUnlocked?: boolean
  levelXpBonus?: number
}

/**
 * Called after a successful submission to update user progress
 */
export async function updateProgressAfterSubmission(opts: {
  userId: string
  questId: string
  submissionId: string
  status: 'accepted' | 'wrong_answer' | 'runtime_error' | 'time_limit'
}): Promise<ProgressUpdateResult | null> {
  const { userId, questId, submissionId, status } = opts

  // Only update progress for accepted submissions
  if (status !== 'accepted') {
    // Still increment attempts
    await incrementAttempts(userId, questId)
    return null
  }

  // Get quest info for XP calculation
  const quest = await db.select().from(quests).where(eq(quests.id, questId)).limit(1)
  if (!quest[0]) return null

  const baseXp = quest[0].xpReward

  // Get or create user progress for this quest
  const existing = await db
    .select()
    .from(userProgress)
    .where(and(eq(userProgress.userId, userId), eq(userProgress.questId, questId)))
    .limit(1)

  const wasAlreadyCompleted = existing[0]?.status === 'completed'
  const attempts = (existing[0]?.attempts ?? 0) + 1
  const isPerfect = attempts === 1

  // Calculate XP earned
  let xpEarned = 0
  if (!wasAlreadyCompleted) {
    xpEarned = baseXp
    if (isPerfect) {
      xpEarned = Math.floor(xpEarned * 1.5) // 50% bonus for first-try
    }
  } else {
    xpEarned = Math.floor(baseXp * 0.1) // 10% for re-completing
  }

  // Update or create progress record
  if (existing[0]) {
    await db
      .update(userProgress)
      .set({
        status: 'completed',
        attempts,
        bestSubmissionId: submissionId,
        xpEarned: existing[0].xpEarned + xpEarned,
        completedAt: wasAlreadyCompleted ? existing[0].completedAt : new Date(),
      })
      .where(eq(userProgress.id, existing[0].id))
  } else {
    await db.insert(userProgress).values({
      id: randomUUID(),
      userId,
      questId,
      status: 'completed',
      attempts: 1,
      bestSubmissionId: submissionId,
      xpEarned,
      completedAt: new Date(),
    })
  }

  // Update user stats
  const statsResult = await updateUserStats({
    userId,
    xpEarned,
    questCompleted: !wasAlreadyCompleted,
    isPerfect: isPerfect && !wasAlreadyCompleted,
  })

  // Update level progress if this is a new completion
  let levelResult: { levelCompleted: boolean; nextLevelUnlocked: boolean; xpBonus: number } | null = null
  if (!wasAlreadyCompleted) {
    levelResult = await updateLevelProgressAfterQuest(userId, questId)
  }

  // Check for achievements
  const achievementsUnlocked = await checkAndUnlockAchievements(userId)

  // Calculate final XP including level bonus
  const finalTotalXp = statsResult.totalXp + (levelResult?.xpBonus ?? 0)

  return {
    questCompleted: !wasAlreadyCompleted,
    xpEarned: xpEarned + (levelResult?.xpBonus ?? 0),
    totalXp: finalTotalXp,
    newLevel: statsResult.leveledUp ? statsResult.level : undefined,
    achievementsUnlocked,
    isPerfect: isPerfect && !wasAlreadyCompleted,
    levelCompleted: levelResult?.levelCompleted,
    nextLevelUnlocked: levelResult?.nextLevelUnlocked,
    levelXpBonus: levelResult?.xpBonus,
  }
}

async function incrementAttempts(userId: string, questId: string) {
  const existing = await db
    .select()
    .from(userProgress)
    .where(and(eq(userProgress.userId, userId), eq(userProgress.questId, questId)))
    .limit(1)

  if (existing[0]) {
    await db
      .update(userProgress)
      .set({
        attempts: existing[0].attempts + 1,
        status: existing[0].status === 'available' ? 'in_progress' : existing[0].status,
      })
      .where(eq(userProgress.id, existing[0].id))
  } else {
    await db.insert(userProgress).values({
      id: randomUUID(),
      userId,
      questId,
      status: 'in_progress',
      attempts: 1,
      xpEarned: 0,
    })
  }
}

async function updateUserStats(opts: {
  userId: string
  xpEarned: number
  questCompleted: boolean
  isPerfect: boolean
}): Promise<{ totalXp: number; level: number; leveledUp: boolean }> {
  const { userId, xpEarned, questCompleted, isPerfect } = opts

  // Get or create user stats
  const existing = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1)

  if (!existing[0]) {
    // Create initial stats
    const newTotalXp = xpEarned
    const newLevel = calculateLevelFromXp(newTotalXp)
    await db.insert(userStats).values({
      userId,
      totalXp: newTotalXp,
      level: newLevel,
      questsCompleted: questCompleted ? 1 : 0,
      perfectSolutions: isPerfect ? 1 : 0,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveAt: new Date(),
    })
    return { totalXp: newTotalXp, level: newLevel, leveledUp: newLevel > 1 }
  }

  const oldLevel = existing[0].level
  const newTotalXp = existing[0].totalXp + xpEarned
  const newLevel = calculateLevelFromXp(newTotalXp)

  await db
    .update(userStats)
    .set({
      totalXp: newTotalXp,
      level: newLevel,
      questsCompleted: questCompleted
        ? existing[0].questsCompleted + 1
        : existing[0].questsCompleted,
      perfectSolutions: isPerfect
        ? existing[0].perfectSolutions + 1
        : existing[0].perfectSolutions,
      lastActiveAt: new Date(),
    })
    .where(eq(userStats.userId, userId))

  return {
    totalXp: newTotalXp,
    level: newLevel,
    leveledUp: newLevel > oldLevel,
  }
}

/**
 * Update user's streak (call on login/daily activity)
 */
export async function updateStreak(userId: string): Promise<{ currentStreak: number; longestStreak: number }> {
  const existing = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1)

  if (!existing[0]) {
    await db.insert(userStats).values({
      userId,
      totalXp: 0,
      level: 1,
      questsCompleted: 0,
      perfectSolutions: 0,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveAt: new Date(),
    })
    return { currentStreak: 1, longestStreak: 1 }
  }

  const lastActive = new Date(existing[0].lastActiveAt)
  const now = new Date()
  
  // Check if last activity was yesterday (continue streak) or earlier (reset)
  const lastActiveDay = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate())
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.floor((today.getTime() - lastActiveDay.getTime()) / (1000 * 60 * 60 * 24))

  let newStreak = existing[0].currentStreak
  if (diffDays === 0) {
    // Same day, no change
  } else if (diffDays === 1) {
    // Next day, increment streak
    newStreak = existing[0].currentStreak + 1
  } else {
    // Missed days, reset streak
    newStreak = 1
  }

  const newLongest = Math.max(newStreak, existing[0].longestStreak)

  await db
    .update(userStats)
    .set({
      currentStreak: newStreak,
      longestStreak: newLongest,
      lastActiveAt: now,
    })
    .where(eq(userStats.userId, userId))

  return { currentStreak: newStreak, longestStreak: newLongest }
}

async function checkAndUnlockAchievements(userId: string): Promise<string[]> {
  // Get user stats
  const stats = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1)
  if (!stats[0]) return []

  // Get already unlocked achievements
  const unlocked = await db
    .select({ achievementId: userAchievements.achievementId })
    .from(userAchievements)
    .where(eq(userAchievements.userId, userId))

  const unlockedIds = new Set(unlocked.map((a) => a.achievementId))

  // Get all achievements
  const allAchievements = await db.select().from(achievements)

  const newlyUnlocked: string[] = []

  for (const achievement of allAchievements) {
    if (unlockedIds.has(achievement.id)) continue

    const criteria = achievement.criteriaJson as { type: string; count?: number; category?: string } | null
    if (!criteria) continue

    let shouldUnlock = false

    switch (criteria.type) {
      case 'quests_completed':
        shouldUnlock = stats[0].questsCompleted >= (criteria.count ?? 0)
        break
      case 'perfect_solutions':
        shouldUnlock = stats[0].perfectSolutions >= (criteria.count ?? 0)
        break
      case 'streak':
        shouldUnlock = stats[0].currentStreak >= (criteria.count ?? 0) ||
                       stats[0].longestStreak >= (criteria.count ?? 0)
        break
      case 'level':
        shouldUnlock = stats[0].level >= (criteria.count ?? 0)
        break
      case 'total_xp':
        shouldUnlock = stats[0].totalXp >= (criteria.count ?? 0)
        break
      // skill_category would need additional queries
    }

    if (shouldUnlock) {
      await db.insert(userAchievements).values({
        id: randomUUID(),
        userId,
        achievementId: achievement.id,
      })
      newlyUnlocked.push(achievement.id)

      // Award achievement XP
      if (achievement.xpReward > 0) {
        await db
          .update(userStats)
          .set({
            totalXp: stats[0].totalXp + achievement.xpReward,
            level: calculateLevelFromXp(stats[0].totalXp + achievement.xpReward),
          })
          .where(eq(userStats.userId, userId))
      }
    }
  }

  return newlyUnlocked
}

/**
 * Get user's quest progress summary
 */
export async function getUserProgress(userId: string): Promise<Map<string, { status: string; attempts: number; xpEarned: number }>> {
  const progress = await db
    .select({
      questId: userProgress.questId,
      status: userProgress.status,
      attempts: userProgress.attempts,
      xpEarned: userProgress.xpEarned,
    })
    .from(userProgress)
    .where(eq(userProgress.userId, userId))

  return new Map(progress.map((p) => [p.questId, { status: p.status, attempts: p.attempts, xpEarned: p.xpEarned }]))
}

/**
 * Get user stats
 */
export async function getUserStats(userId: string) {
  const stats = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1)
  
  if (!stats[0]) {
    return {
      totalXp: 0,
      level: 1,
      questsCompleted: 0,
      perfectSolutions: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveAt: null,
    }
  }

  return stats[0]
}

/**
 * Get user's unlocked achievements
 */
export async function getUserAchievements(userId: string) {
  const result = await db
    .select({
      id: achievements.id,
      name: achievements.name,
      description: achievements.description,
      icon: achievements.icon,
      xpReward: achievements.xpReward,
      unlockedAt: userAchievements.unlockedAt,
    })
    .from(userAchievements)
    .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
    .where(eq(userAchievements.userId, userId))

  return result
}

/**
 * Get leaderboard (top users by XP)
 */
export async function getLeaderboard(limit = 10) {
  const result = await db
    .select({
      rank: sql<number>`row_number() over (order by ${userStats.totalXp} desc)`.as('rank'),
      userId: userStats.userId,
      totalXp: userStats.totalXp,
      level: userStats.level,
      questsCompleted: userStats.questsCompleted,
    })
    .from(userStats)
    .orderBy(desc(userStats.totalXp))
    .limit(limit)

  return result
}

/**
 * Initialize stats for a new user
 */
export async function initializeUserStats(userId: string) {
  const existing = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1)
  if (existing[0]) return existing[0]

  await db.insert(userStats).values({
    userId,
    totalXp: 0,
    level: 1,
    questsCompleted: 0,
    perfectSolutions: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveAt: new Date(),
  })

  return {
    userId,
    totalXp: 0,
    level: 1,
    questsCompleted: 0,
    perfectSolutions: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveAt: new Date(),
    updatedAt: new Date(),
  }
}

// ==================== LEVEL PROGRESS ====================

/**
 * Get all levels with user progress
 */
export async function getLevelsWithProgress(userId: string | null) {
  const allLevels = await db.select().from(levels).orderBy(asc(levels.order))
  
  if (!userId) {
    // Return levels with default locked status for unauthenticated users
    return allLevels.map((level, index) => ({
      ...level,
      status: index === 0 ? 'unlocked' : 'locked',
      questsCompleted: 0,
      totalQuests: 0,
    }))
  }

  // Get user level progress
  const progress = await db
    .select()
    .from(userLevelProgress)
    .where(eq(userLevelProgress.userId, userId))

  const progressMap = new Map(progress.map((p) => [p.levelId, p]))

  return allLevels.map((level, index) => {
    const levelProgress = progressMap.get(level.id)
    return {
      ...level,
      status: levelProgress?.status ?? (index === 0 ? 'unlocked' : 'locked'),
      questsCompleted: levelProgress?.questsCompleted ?? 0,
      totalQuests: levelProgress?.totalQuests ?? 0,
      unlockedAt: levelProgress?.unlockedAt ?? null,
      completedAt: levelProgress?.completedAt ?? null,
    }
  })
}

/**
 * Get a single level with its NPCs and quests
 */
export async function getLevelWithNpcs(levelId: string, userId: string | null) {
  // Get level
  const level = await db.select().from(levels).where(eq(levels.id, levelId)).limit(1)
  if (!level[0]) return null

  // Get NPCs in this level
  const npcsInLevel = await db
    .select({
      levelNpcId: levelNpcs.id,
      npcId: levelNpcs.npcId,
      positionX: levelNpcs.positionX,
      positionY: levelNpcs.positionY,
    })
    .from(levelNpcs)
    .where(eq(levelNpcs.levelId, levelId))

  // Get quest assignments for these NPCs
  const levelNpcIds = npcsInLevel.map((n) => n.levelNpcId)
  const questAssignments = levelNpcIds.length > 0
    ? await db
        .select({
          levelNpcId: levelNpcQuests.levelNpcId,
          questId: levelNpcQuests.questId,
          dialogText: levelNpcQuests.dialogText,
          order: levelNpcQuests.order,
          questName: quests.name,
          questDescription: quests.description,
          starterCode: quests.starterCode,
          xpReward: quests.xpReward,
          difficulty: quests.difficulty,
        })
        .from(levelNpcQuests)
        .innerJoin(quests, eq(levelNpcQuests.questId, quests.id))
        .where(sql`${levelNpcQuests.levelNpcId} IN ${levelNpcIds}`)
        .orderBy(asc(levelNpcQuests.order))
    : []

  // Get user quest progress
  let questProgressMap = new Map<string, { status: string; attempts: number }>()
  if (userId) {
    const questProgress = await getUserProgress(userId)
    questProgressMap = questProgress as Map<string, { status: string; attempts: number }>
  }

  // Build NPC data with quests
  const questsByLevelNpc = new Map<string, typeof questAssignments>()
  for (const qa of questAssignments) {
    const existing = questsByLevelNpc.get(qa.levelNpcId) ?? []
    existing.push(qa)
    questsByLevelNpc.set(qa.levelNpcId, existing)
  }

  const npcsWithQuests = npcsInLevel.map((npc) => {
    const npcQuests = questsByLevelNpc.get(npc.levelNpcId) ?? []
    return {
      levelNpcId: npc.levelNpcId,
      npcId: npc.npcId,
      position: { x: npc.positionX, y: npc.positionY },
      quests: npcQuests.map((q) => {
        const progress = questProgressMap.get(q.questId)
        return {
          questId: q.questId,
          name: q.questName,
          description: q.questDescription,
          dialogText: q.dialogText,
          starterCode: q.starterCode,
          xpReward: q.xpReward,
          difficulty: q.difficulty,
          status: progress?.status ?? 'available',
          attempts: progress?.attempts ?? 0,
        }
      }),
    }
  })

  // Get level progress
  let levelStatus = 'locked'
  let questsCompleted = 0
  const totalQuests = questAssignments.length

  if (userId) {
    const levelProgress = await db
      .select()
      .from(userLevelProgress)
      .where(and(eq(userLevelProgress.userId, userId), eq(userLevelProgress.levelId, levelId)))
      .limit(1)

    if (levelProgress[0]) {
      levelStatus = levelProgress[0].status
      questsCompleted = levelProgress[0].questsCompleted
    } else if (level[0].order === 1) {
      // First level is always unlocked
      levelStatus = 'unlocked'
    }
  } else if (level[0].order === 1) {
    levelStatus = 'unlocked'
  }

  return {
    ...level[0],
    status: levelStatus,
    questsCompleted,
    totalQuests,
    npcs: npcsWithQuests,
  }
}

/**
 * Initialize level progress for a user (unlock level 1)
 */
export async function initializeUserLevelProgress(userId: string) {
  // Get first level
  const firstLevel = await db
    .select()
    .from(levels)
    .orderBy(asc(levels.order))
    .limit(1)

  if (!firstLevel[0]) return

  // Check if already initialized
  const existing = await db
    .select()
    .from(userLevelProgress)
    .where(and(eq(userLevelProgress.userId, userId), eq(userLevelProgress.levelId, firstLevel[0].id)))
    .limit(1)

  if (existing[0]) return existing[0]

  // Count total quests in first level
  const questCount = await countQuestsInLevel(firstLevel[0].id)

  // Create progress for first level as unlocked
  const progress = {
    id: randomUUID(),
    userId,
    levelId: firstLevel[0].id,
    status: 'unlocked',
    questsCompleted: 0,
    totalQuests: questCount,
    unlockedAt: new Date(),
  }

  await db.insert(userLevelProgress).values(progress)

  return progress
}

/**
 * Count quests in a level
 */
async function countQuestsInLevel(levelId: string): Promise<number> {
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(levelNpcQuests)
    .innerJoin(levelNpcs, eq(levelNpcQuests.levelNpcId, levelNpcs.id))
    .where(eq(levelNpcs.levelId, levelId))

  return Number(result[0]?.count ?? 0)
}

/**
 * Check and update level completion after quest is completed
 */
export async function updateLevelProgressAfterQuest(userId: string, questId: string): Promise<{
  levelCompleted: boolean
  nextLevelUnlocked: boolean
  xpBonus: number
} | null> {
  // Find which level this quest belongs to
  const questInLevel = await db
    .select({
      levelId: levelNpcs.levelId,
      levelOrder: levels.order,
      levelXpReward: levels.xpReward,
    })
    .from(levelNpcQuests)
    .innerJoin(levelNpcs, eq(levelNpcQuests.levelNpcId, levelNpcs.id))
    .innerJoin(levels, eq(levelNpcs.levelId, levels.id))
    .where(eq(levelNpcQuests.questId, questId))
    .limit(1)

  if (!questInLevel[0]) return null

  const { levelId, levelOrder, levelXpReward } = questInLevel[0]

  // Get or create user level progress
  let levelProgress = await db
    .select()
    .from(userLevelProgress)
    .where(and(eq(userLevelProgress.userId, userId), eq(userLevelProgress.levelId, levelId)))
    .limit(1)

  const totalQuests = await countQuestsInLevel(levelId)

  if (!levelProgress[0]) {
    // Create level progress
    await db.insert(userLevelProgress).values({
      id: randomUUID(),
      userId,
      levelId,
      status: 'in_progress',
      questsCompleted: 1,
      totalQuests,
      unlockedAt: new Date(),
    })
    levelProgress = await db
      .select()
      .from(userLevelProgress)
      .where(and(eq(userLevelProgress.userId, userId), eq(userLevelProgress.levelId, levelId)))
      .limit(1)
  }

  // Count completed quests in this level
  const questsInLevel = await db
    .select({ questId: levelNpcQuests.questId })
    .from(levelNpcQuests)
    .innerJoin(levelNpcs, eq(levelNpcQuests.levelNpcId, levelNpcs.id))
    .where(eq(levelNpcs.levelId, levelId))

  const questIds = questsInLevel.map((q) => q.questId)
  
  const completedQuests = questIds.length > 0
    ? await db
        .select({ questId: userProgress.questId })
        .from(userProgress)
        .where(and(
          eq(userProgress.userId, userId),
          eq(userProgress.status, 'completed'),
          sql`${userProgress.questId} IN ${questIds}`
        ))
    : []

  const questsCompleted = completedQuests.length
  const wasCompleted = levelProgress[0]?.status === 'completed'
  const isNowCompleted = questsCompleted >= totalQuests

  // Update level progress
  await db
    .update(userLevelProgress)
    .set({
      questsCompleted,
      totalQuests,
      status: isNowCompleted ? 'completed' : 'in_progress',
      completedAt: isNowCompleted && !wasCompleted ? new Date() : levelProgress[0]?.completedAt,
    })
    .where(eq(userLevelProgress.id, levelProgress[0]!.id))

  let nextLevelUnlocked = false
  let xpBonus = 0

  // If level is newly completed, unlock next level and award XP
  if (isNowCompleted && !wasCompleted) {
    xpBonus = levelXpReward

    // Award XP bonus
    await db
      .update(userStats)
      .set({
        totalXp: sql`${userStats.totalXp} + ${xpBonus}`,
      })
      .where(eq(userStats.userId, userId))

    // Unlock next level
    const nextLevel = await db
      .select()
      .from(levels)
      .where(eq(levels.order, levelOrder + 1))
      .limit(1)

    if (nextLevel[0]) {
      const nextLevelProgress = await db
        .select()
        .from(userLevelProgress)
        .where(and(eq(userLevelProgress.userId, userId), eq(userLevelProgress.levelId, nextLevel[0].id)))
        .limit(1)

      if (!nextLevelProgress[0]) {
        const nextLevelQuestCount = await countQuestsInLevel(nextLevel[0].id)
        await db.insert(userLevelProgress).values({
          id: randomUUID(),
          userId,
          levelId: nextLevel[0].id,
          status: 'unlocked',
          questsCompleted: 0,
          totalQuests: nextLevelQuestCount,
          unlockedAt: new Date(),
        })
        nextLevelUnlocked = true
      }
    }
  }

  return {
    levelCompleted: isNowCompleted && !wasCompleted,
    nextLevelUnlocked,
    xpBonus,
  }
}

/**
 * Get current level for a user (uses stored selection, or falls back to highest unlocked)
 */
export async function getCurrentLevel(userId: string | null) {
  // Get first level as default
  const firstLevel = await db.select().from(levels).orderBy(asc(levels.order)).limit(1)
  
  if (!userId || !firstLevel[0]) {
    return firstLevel[0] ?? null
  }

  // Check if user has a stored current level selection
  const [userData] = await db
    .select({ currentLevelId: user.currentLevelId })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)

  if (userData?.currentLevelId) {
    // Verify the level exists and is unlocked for this user
    const [storedLevel] = await db
      .select()
      .from(levels)
      .where(eq(levels.id, userData.currentLevelId))
      .limit(1)

    if (storedLevel) {
      // Check if user has this level unlocked
      const [progress] = await db
        .select({ status: userLevelProgress.status })
        .from(userLevelProgress)
        .where(and(
          eq(userLevelProgress.userId, userId),
          eq(userLevelProgress.levelId, userData.currentLevelId)
        ))
        .limit(1)

      if (progress && progress.status !== 'locked') {
        return storedLevel
      }
    }
  }

  // Fallback: Find highest unlocked, incomplete level
  const unlockedLevels = await db
    .select({
      levelId: userLevelProgress.levelId,
      status: userLevelProgress.status,
      order: levels.order,
    })
    .from(userLevelProgress)
    .innerJoin(levels, eq(userLevelProgress.levelId, levels.id))
    .where(eq(userLevelProgress.userId, userId))
    .orderBy(desc(levels.order))

  // Return first in_progress or unlocked level, or first level if none
  const currentProgress = unlockedLevels.find(
    (l) => l.status === 'in_progress' || l.status === 'unlocked'
  )

  if (currentProgress) {
    const level = await db.select().from(levels).where(eq(levels.id, currentProgress.levelId)).limit(1)
    return level[0] ?? firstLevel[0]
  }

  return firstLevel[0]
}

/**
 * Set the user's current level selection (persists across sessions)
 */
export async function setCurrentLevel(userId: string, levelId: string): Promise<boolean> {
  // Verify level exists
  const [level] = await db.select().from(levels).where(eq(levels.id, levelId)).limit(1)
  if (!level) return false

  // Verify user has access to this level
  const [progress] = await db
    .select({ status: userLevelProgress.status })
    .from(userLevelProgress)
    .where(and(
      eq(userLevelProgress.userId, userId),
      eq(userLevelProgress.levelId, levelId)
    ))
    .limit(1)

  if (!progress || progress.status === 'locked') {
    return false
  }

  // Update user's current level
  await db
    .update(user)
    .set({ currentLevelId: levelId })
    .where(eq(user.id, userId))

  return true
}
