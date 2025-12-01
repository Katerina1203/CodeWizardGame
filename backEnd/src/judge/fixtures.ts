import type { JudgeQuestDefinition } from './types'

/**
 * Temporary in-memory quest definitions so the judge API is usable before
 * quests/tests are persisted in Postgres. The DB-backed implementation will
 * replace this in the db-quests-submissions task.
 */
export function getQuestDefinitionFixture(questId: string): JudgeQuestDefinition | null {
  // Frontend currently uses `quest.name` like "Quest 1", "Quest 2".
  if (questId === 'Quest 1') {
    return {
      questId,
      functionName: 'sum',
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      tests: [
        { name: 'sum_small', args: [1, 2], expected: 3 },
        { name: 'sum_zero', args: [0, 0], expected: 0 },
        { name: 'sum_negative', args: [-5, 2], expected: -3 },
      ],
    }
  }

  if (questId === 'Quest 2') {
    return {
      questId,
      functionName: 'countGoldCoins',
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      tests: [
        { name: 'count_empty', args: [[]], expected: 0 },
        { name: 'count_basic', args: [[{ type: 'gold' }, { type: 'gold' }]], expected: 2 },
        { name: 'count_mixed', args: [[{ type: 'gold' }, { type: 'silver' }, { type: 'gold' }]], expected: 2 },
      ],
    }
  }

  return null
}

