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

  if (questId === 'Quest 3') {
    return {
      questId,
      functionName: 'findMax',
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      tests: [
        { name: 'max_positive', args: [[1, 5, 3, 9, 2]], expected: 9 },
        { name: 'max_negative', args: [[-5, -2, -10]], expected: -2 },
        { name: 'max_single', args: [[42]], expected: 42 },
      ],
    }
  }

  if (questId === 'Quest 4') {
    return {
      questId,
      functionName: 'reverseString',
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      tests: [
        { name: 'reverse_word', args: ['hello'], expected: 'olleh' },
        { name: 'reverse_sentence', args: ['code mage'], expected: 'egam edoc' },
        { name: 'reverse_empty', args: [''], expected: '' },
        { name: 'reverse_single', args: ['a'], expected: 'a' },
      ],
    }
  }

  if (questId === 'Quest 5') {
    return {
      questId,
      functionName: 'fizzBuzz',
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      tests: [
        { name: 'fizzbuzz_fizz', args: [3], expected: 'Fizz' },
        { name: 'fizzbuzz_buzz', args: [5], expected: 'Buzz' },
        { name: 'fizzbuzz_fizzbuzz', args: [15], expected: 'FizzBuzz' },
        { name: 'fizzbuzz_number', args: [7], expected: '7' },
      ],
    }
  }

  return null
}

