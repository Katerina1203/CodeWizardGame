import { db, pool } from '@/db/db'
import { questTests, quests } from '@/db/schema'

async function main() {
  // Uses the same quest IDs the frontend currently sends: `quest.name` ("Quest 1", "Quest 2").
  await db
    .insert(quests)
    .values([
      {
        id: 'Quest 1',
        name: 'Quest 1',
        description: 'The Sum of Two Numbers',
        starterCode: `// Write a function that returns the sum of two numbers\nfunction sum(a, b) {\n  // write your code here\n}\n`,
        functionName: 'sum',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
      },
      {
        id: 'Quest 2',
        name: 'Quest 2',
        description: 'Count the Gold Coins',
        starterCode: `// Write a function that counts the gold coins in the bag\nfunction countGoldCoins(bag) {\n  // write your code here\n}\n`,
        functionName: 'countGoldCoins',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
      },
    ])
    .onConflictDoNothing()

  // Minimal hidden tests (DB-backed). You can expand these anytime by inserting a higher `version`.
  await db
    .insert(questTests)
    .values([
      {
        id: 'Quest 1:v1',
        questId: 'Quest 1',
        version: 1,
        testsJson: [
          { name: 'sum_small', args: [1, 2], expected: 3 },
          { name: 'sum_zero', args: [0, 0], expected: 0 },
          { name: 'sum_negative', args: [-5, 2], expected: -3 },
        ],
      },
      {
        id: 'Quest 2:v1',
        questId: 'Quest 2',
        version: 1,
        testsJson: [
          { name: 'count_empty', args: [[]], expected: 0 },
          { name: 'count_basic', args: [[{ type: 'gold' }, { type: 'gold' }]], expected: 2 },
          { name: 'count_mixed', args: [[{ type: 'gold' }, { type: 'silver' }, { type: 'gold' }]], expected: 2 },
        ],
      },
    ])
    .onConflictDoNothing()

  // eslint-disable-next-line no-console
  console.log('Seeded judge quests/tests.')
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => {
    pool.end()
  })

