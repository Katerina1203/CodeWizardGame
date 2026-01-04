import { db, pool } from '@/db/db'
import { user, account, userStats, userLevelProgress, levels, userCinematics } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'

async function main() {
  console.log('Creating admin account...')

  const adminEmail = 'admin@admin.com'
  const adminPassword = 'admin'
  const adminUserId = 'admin-user-id'

  // Check if admin already exists
  const existingUser = await db
    .select()
    .from(user)
    .where(eq(user.email, adminEmail))
    .limit(1)

  if (existingUser.length > 0) {
    console.log('Admin user already exists. Updating...')

    // Update user to ensure isAdmin is set
    await db
      .update(user)
      .set({
        isAdmin: true,
        updatedAt: new Date(),
      })
      .where(eq(user.id, existingUser[0].id))

    // Update password hash
    const hashedPassword = await hashPassword(adminPassword)
    await db
      .update(account)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(account.userId, existingUser[0].id))

    // Update user stats to unlock everything
    await db
      .update(userStats)
      .set({
        totalXp: 999999,
        level: 99,
        questsCompleted: 999,
        perfectSolutions: 999,
        updatedAt: new Date(),
      })
      .where(eq(userStats.userId, existingUser[0].id))

    // Get all levels and unlock them
    const allLevels = await db.select().from(levels)

    for (const level of allLevels) {
      await db
        .insert(userLevelProgress)
        .values({
          id: `admin-level-${level.id}`,
          userId: existingUser[0].id,
          levelId: level.id,
          status: 'unlocked',
          questsCompleted: 0,
          totalQuests: 0,
          unlockedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [userLevelProgress.id],
          set: {
            status: 'unlocked',
            unlockedAt: new Date(),
          },
        })
    }

    // Clear cinematic watch history so intro plays again
    await db
      .delete(userCinematics)
      .where(eq(userCinematics.userId, existingUser[0].id))
    
    console.log('✅ Admin account updated - all levels unlocked, tutorial reset!')
    return
  }

  // Create new admin user
  const hashedPassword = await hashPassword(adminPassword)

  // Insert user
  await db.insert(user).values({
    id: adminUserId,
    name: 'Admin',
    email: adminEmail,
    emailVerified: true,
    isAdmin: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  // Insert account with hashed password
  await db.insert(account).values({
    id: `admin-account-id`,
    accountId: adminEmail,
    providerId: 'credential',
    userId: adminUserId,
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  // Insert user stats
  await db.insert(userStats).values({
    userId: adminUserId,
    totalXp: 999999,
    level: 99,
    questsCompleted: 999,
    perfectSolutions: 999,
    currentStreak: 999,
    longestStreak: 999,
    lastActiveAt: new Date(),
    updatedAt: new Date(),
  })

  // Get all levels and unlock them
  const allLevels = await db.select().from(levels)

  console.log(`Unlocking ${allLevels.length} levels...`)

  for (const level of allLevels) {
    await db.insert(userLevelProgress).values({
      id: `admin-level-${level.id}`,
      userId: adminUserId,
      levelId: level.id,
      status: 'unlocked',
      questsCompleted: 0,
      totalQuests: 0,
      unlockedAt: new Date(),
    })
  }

  console.log('✅ Admin account created successfully!')
  console.log('   Email: admin@admin.com')
  console.log('   Password: admin')
  console.log('   All levels unlocked!')
}

main()
  .catch((err) => {
    console.error('Seed error:', err)
    process.exitCode = 1
  })
  .finally(() => {
    pool.end()
  })
