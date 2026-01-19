import { db, pool } from '@/db/db'
import { skillCategories, quests, questTests, npcs, achievements, levels, levelNpcs, levelNpcQuests, cinematics } from '@/db/schema'

async function main() {
  console.log('Seeding skill categories...')
  
  // Seed skill categories
  await db
    .insert(skillCategories)
    .values([
      {
        id: 'basics',
        name: 'Basics',
        description: 'Fundamental programming concepts like variables and operators',
        icon: '📚',
      },
      {
        id: 'functions',
        name: 'Functions',
        description: 'Creating and using functions',
        icon: '⚡',
      },
      {
        id: 'arrays',
        name: 'Arrays',
        description: 'Working with arrays and lists',
        icon: '📋',
      },
      {
        id: 'objects',
        name: 'Objects',
        description: 'Object manipulation and properties',
        icon: '📦',
      },
      {
        id: 'loops',
        name: 'Loops',
        description: 'Iteration and loop constructs',
        icon: '🔄',
      },
      {
        id: 'conditionals',
        name: 'Conditionals',
        description: 'If statements and logical operations',
        icon: '🔀',
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding quests...')

  // Seed quests - ordered by difficulty
  await db
    .insert(quests)
    .values([
      // === LEVEL 1 - Very simple quests ===
      {
        id: 'quest-double',
        name: 'Double the Number',
        description: 'Write a function that doubles a number. Simply multiply the input by 2!',
        starterCode: `// Double the number
function double(n) {
  // Multiply n by 2 and return it
}
`,
        functionName: 'double',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 25,
        difficulty: 'beginner',
        skillCategoryId: 'basics',
      },
      {
        id: 'quest-greet',
        name: 'Say Hello',
        description: 'Write a function that returns a greeting. Given a name, return "Hello, [name]!"',
        starterCode: `// Return a greeting message
function greet(name) {
  // Return "Hello, " + name + "!"
}
`,
        functionName: 'greet',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 25,
        difficulty: 'beginner',
        skillCategoryId: 'basics',
      },
      // === LEVEL 2 - Basic quests ===
      {
        id: 'quest-sum',
        name: 'The Sum of Two Numbers',
        description: 'Write a function that returns the sum of two numbers.',
        starterCode: `// Write a function that returns the sum of two numbers
function sum(a, b) {
  // write your code here
}
`,
        functionName: 'sum',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 50,
        difficulty: 'beginner',
        skillCategoryId: 'basics',
      },
      {
        id: 'quest-max',
        name: 'Find the Maximum',
        description: 'Write a function that finds the maximum number in an array.',
        starterCode: `// Write a function that finds the maximum number
function findMax(numbers) {
  // write your code here
}
`,
        functionName: 'findMax',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 75,
        difficulty: 'beginner',
        skillCategoryId: 'arrays',
      },
      // === LEVEL 3 - Intermediate quests (NPCs give multiple quests) ===
      {
        id: 'quest-reverse',
        name: 'Reverse a String',
        description: 'Write a function that reverses a given string.',
        starterCode: `// Write a function that reverses a string
function reverseString(str) {
  // write your code here
}
`,
        functionName: 'reverseString',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 75,
        difficulty: 'beginner',
        skillCategoryId: 'basics',
      },
      {
        id: 'quest-gold',
        name: 'Count the Gold Coins',
        description: 'Write a function that counts items with type "gold" in an array.',
        starterCode: `// Write a function that counts the gold coins in the bag
function countGoldCoins(bag) {
  // write your code here
}
`,
        functionName: 'countGoldCoins',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 100,
        difficulty: 'intermediate',
        skillCategoryId: 'arrays',
      },
      {
        id: 'quest-fizzbuzz',
        name: 'FizzBuzz Magic',
        description: 'Return "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, or the number as string.',
        starterCode: `// Implement FizzBuzz
function fizzBuzz(n) {
  // write your code here
}
`,
        functionName: 'fizzBuzz',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 100,
        difficulty: 'intermediate',
        skillCategoryId: 'conditionals',
      },
      {
        id: 'quest-palindrome',
        name: 'Palindrome Check',
        description: 'Check if a string is a palindrome (reads the same forwards and backwards).',
        starterCode: `// Check if a string is a palindrome
function isPalindrome(str) {
  // write your code here
}
`,
        functionName: 'isPalindrome',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 100,
        difficulty: 'intermediate',
        skillCategoryId: 'basics',
      },
      // === LEVEL 4 - Advanced quests ===
      {
        id: 'quest-factorial',
        name: 'Factorial Spell',
        description: 'Calculate the factorial of a number (n!).',
        starterCode: `// Calculate factorial
function factorial(n) {
  // write your code here
}
`,
        functionName: 'factorial',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 120,
        difficulty: 'intermediate',
        skillCategoryId: 'loops',
      },
      // === LEVEL 5 - Expert quests ===
      {
        id: 'quest-flatten',
        name: 'Flatten the Array',
        description: 'Flatten a nested array into a single-level array.',
        starterCode: `// Flatten a nested array
function flatten(arr) {
  // write your code here
}
`,
        functionName: 'flatten',
        constraintsJson: null,
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        xpReward: 150,
        difficulty: 'advanced',
        skillCategoryId: 'arrays',
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding quest tests...')

  // Seed quest tests
  await db
    .insert(questTests)
    .values([
      // Level 1 tests - very simple
      {
        id: 'quest-double:v1',
        questId: 'quest-double',
        version: 1,
        testsJson: [
          { name: 'double_2', args: [2], expected: 4 },
          { name: 'double_5', args: [5], expected: 10 },
          { name: 'double_0', args: [0], expected: 0 },
          { name: 'double_negative', args: [-3], expected: -6 },
        ],
      },
      {
        id: 'quest-greet:v1',
        questId: 'quest-greet',
        version: 1,
        testsJson: [
          { name: 'greet_world', args: ['World'], expected: 'Hello, World!' },
          { name: 'greet_mage', args: ['Mage'], expected: 'Hello, Mage!' },
          { name: 'greet_empty', args: [''], expected: 'Hello, !' },
        ],
      },
      // Level 2 tests
      {
        id: 'quest-sum:v1',
        questId: 'quest-sum',
        version: 1,
        testsJson: [
          { name: 'sum_small', args: [1, 2], expected: 3 },
          { name: 'sum_zero', args: [0, 0], expected: 0 },
          { name: 'sum_negative', args: [-5, 2], expected: -3 },
          { name: 'sum_large', args: [100, 200], expected: 300 },
        ],
      },
      {
        id: 'quest-max:v1',
        questId: 'quest-max',
        version: 1,
        testsJson: [
          { name: 'max_positive', args: [[1, 5, 3, 9, 2]], expected: 9 },
          { name: 'max_negative', args: [[-5, -2, -10]], expected: -2 },
          { name: 'max_single', args: [[42]], expected: 42 },
          { name: 'max_zeros', args: [[0, 0, 0]], expected: 0 },
        ],
      },
      // Level 3 tests
      {
        id: 'quest-reverse:v1',
        questId: 'quest-reverse',
        version: 1,
        testsJson: [
          { name: 'reverse_word', args: ['hello'], expected: 'olleh' },
          { name: 'reverse_sentence', args: ['code mage'], expected: 'egam edoc' },
          { name: 'reverse_empty', args: [''], expected: '' },
          { name: 'reverse_single', args: ['a'], expected: 'a' },
        ],
      },
      {
        id: 'quest-gold:v1',
        questId: 'quest-gold',
        version: 1,
        testsJson: [
          { name: 'count_empty', args: [[]], expected: 0 },
          { name: 'count_basic', args: [[{ type: 'gold' }, { type: 'gold' }]], expected: 2 },
          { name: 'count_mixed', args: [[{ type: 'gold' }, { type: 'silver' }, { type: 'gold' }]], expected: 2 },
          { name: 'count_none', args: [[{ type: 'silver' }, { type: 'bronze' }]], expected: 0 },
        ],
      },
      {
        id: 'quest-fizzbuzz:v1',
        questId: 'quest-fizzbuzz',
        version: 1,
        testsJson: [
          { name: 'fizzbuzz_fizz', args: [3], expected: 'Fizz' },
          { name: 'fizzbuzz_buzz', args: [5], expected: 'Buzz' },
          { name: 'fizzbuzz_fizzbuzz', args: [15], expected: 'FizzBuzz' },
          { name: 'fizzbuzz_number', args: [7], expected: '7' },
          { name: 'fizzbuzz_one', args: [1], expected: '1' },
        ],
      },
      {
        id: 'quest-palindrome:v1',
        questId: 'quest-palindrome',
        version: 1,
        testsJson: [
          { name: 'palindrome_true', args: ['racecar'], expected: true },
          { name: 'palindrome_false', args: ['hello'], expected: false },
          { name: 'palindrome_single', args: ['a'], expected: true },
          { name: 'palindrome_empty', args: [''], expected: true },
        ],
      },
      // Level 4 tests
      {
        id: 'quest-factorial:v1',
        questId: 'quest-factorial',
        version: 1,
        testsJson: [
          { name: 'factorial_zero', args: [0], expected: 1 },
          { name: 'factorial_one', args: [1], expected: 1 },
          { name: 'factorial_five', args: [5], expected: 120 },
          { name: 'factorial_ten', args: [10], expected: 3628800 },
        ],
      },
      // Level 5 tests
      {
        id: 'quest-flatten:v1',
        questId: 'quest-flatten',
        version: 1,
        testsJson: [
          { name: 'flatten_simple', args: [[[1, 2], [3, 4]]], expected: [1, 2, 3, 4] },
          { name: 'flatten_nested', args: [[[1, [2, 3]], [4]]], expected: [1, 2, 3, 4] },
          { name: 'flatten_empty', args: [[]], expected: [] },
          { name: 'flatten_single', args: [[[1]]], expected: [1] },
        ],
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding NPCs...')

  // Seed NPCs (base definitions - positions are per-level)
  await db
    .insert(npcs)
    .values([
      {
        id: 'princess',
        name: 'Princess Luna',
        sprite: 'princess',
        description: 'A friendly princess who loves mathematics and puzzles',
        dialogJson: [
          {
            text: 'Welcome, brave coder!',
            options: [
              { text: 'Hello!', action: 'greet' },
              { text: 'I need a quest', action: 'quest' },
            ],
          },
        ],
      },
      {
        id: 'dragon',
        name: 'Ember the Dragon',
        sprite: 'dragon',
        description: 'A wise dragon who guards ancient programming secrets',
        dialogJson: [
          {
            text: 'Greetings, young mage...',
            options: [
              { text: 'Hello, dragon!', action: 'greet' },
              { text: 'Teach me!', action: 'quest' },
            ],
          },
        ],
      },
      {
        id: 'wizard',
        name: 'Archmage Syntax',
        sprite: 'hero',
        description: 'The legendary wizard who mastered all programming spells',
        dialogJson: [
          {
            text: 'Ah, a new apprentice approaches...',
            options: [
              { text: 'Master!', action: 'greet' },
              { text: 'I seek knowledge', action: 'quest' },
            ],
          },
        ],
      },
      {
        id: 'bear-mask-boy',
        name: 'Bear Mask Boy',
        sprite: 'bear-mask-boy',
        description: 'A mysterious boy wearing a bear mask.',
        dialogJson: [
          {
            text: '...',
            options: [
              { text: 'Hello?', action: 'greet' },
              { text: 'Got any quests?', action: 'quest' },
            ],
          },
        ],
      },
      {
        id: 'girl',
        name: 'Girl',
        sprite: 'girl',
        description: 'A young girl exploring the world.',
        dialogJson: [
          {
            text: 'Hi there!',
            options: [
              { text: 'Hello!', action: 'greet' },
              { text: 'Do you have a quest for me?', action: 'quest' },
            ],
          },
        ],
      },
      {
        id: 'person',
        name: 'Person',
        sprite: 'person',
        description: 'A regular person.',
        dialogJson: [
          {
            text: 'Hello.',
            options: [
              { text: 'Hi.', action: 'greet' },
              { text: 'Are you a quest giver?', action: 'quest' },
            ],
          },
        ],
      },
      {
        id: 'witch',
        name: 'Witch',
        sprite: 'witch',
        description: 'A witch with a pointy hat.',
        dialogJson: [
          {
            text: 'Hehehe...',
            options: [
              { text: 'What are you laughing at?', action: 'greet' },
              { text: 'I seek a quest!', action: 'quest' },
            ],
          },
        ],
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding levels...')

  // Seed levels
  await db
    .insert(levels)
    .values([
      {
        id: 'level-1',
        name: 'The Beginning',
        mapId: 'lvl1',
        order: 1,
        description: 'Start your journey as a Code Mage. Learn the very basics.',
        xpReward: 50,
      },
      {
        id: 'level-2',
        name: 'First Steps',
        mapId: 'lvl2',
        order: 2,
        description: 'Practice with numbers and arrays.',
        xpReward: 100,
      },
      {
        id: 'level-3',
        name: 'The Challenge Grows',
        mapId: 'lvl3',
        order: 3,
        description: 'Face multiple quests from each mentor. NPCs now give 2 quests each!',
        xpReward: 150,
      },
      {
        id: 'level-4',
        name: 'Loop Legend',
        mapId: 'lvl4',
        order: 4,
        description: 'Master iteration and recursion.',
        xpReward: 200,
      },
      {
        id: 'level-5',
        name: 'The Final Challenge',
        mapId: 'lvl5',
        order: 5,
        description: 'Face the ultimate test of your programming skills.',
        xpReward: 500,
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding level NPCs...')

  // Seed level NPCs (NPC placements per level)
  await db
    .insert(levelNpcs)
    .values([
      // === LEVEL 1: Princess + Dragon, 1 quest each ===
      {
        id: 'lvl1-princess',
        levelId: 'level-1',
        npcId: 'princess',
        positionX: 700,
        positionY: 500,
      },
      {
        id: 'lvl1-dragon',
        levelId: 'level-1',
        npcId: 'dragon',
        positionX: 1200,
        positionY: 500,
      },
      // === LEVEL 2: Princess + Dragon, 1 quest each ===
      {
        id: 'lvl2-princess',
        levelId: 'level-2',
        npcId: 'princess',
        positionX: 600,
        positionY: 400,
      },
      {
        id: 'lvl2-dragon',
        levelId: 'level-2',
        npcId: 'dragon',
        positionX: 1300,
        positionY: 600,
      },
      // === LEVEL 3: Princess + Dragon, 2 quests each (multi-quest mechanic starts) ===
      {
        id: 'lvl3-princess',
        levelId: 'level-3',
        npcId: 'princess',
        positionX: 500,
        positionY: 450,
      },
      {
        id: 'lvl3-dragon',
        levelId: 'level-3',
        npcId: 'dragon',
        positionX: 1400,
        positionY: 450,
      },
      // === LEVEL 4: Wizard appears ===
      {
        id: 'lvl4-wizard',
        levelId: 'level-4',
        npcId: 'wizard',
        positionX: 960,
        positionY: 400,
      },
      // === LEVEL 5: All NPCs for final challenge ===
      {
        id: 'lvl5-wizard',
        levelId: 'level-5',
        npcId: 'wizard',
        positionX: 960,
        positionY: 300,
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding level NPC quests...')

  // Seed level NPC quests (quest assignments per NPC per level)
  await db
    .insert(levelNpcQuests)
    .values([
      // === LEVEL 1: 1 simple quest per NPC ===
      {
        id: 'lvl1-princess-double',
        levelNpcId: 'lvl1-princess',
        questId: 'quest-double',
        dialogText: [
          'Welcome, young mage! I am Princess Luna.',
          'Let me teach you your first spell - doubling numbers!',
          'Simply multiply any number by 2.',
        ],
        order: 0,
      },
      {
        id: 'lvl1-dragon-greet',
        levelNpcId: 'lvl1-dragon',
        questId: 'quest-greet',
        dialogText: [
          'Greetings, brave one! I am Ember.',
          'Your first task is simple - learn to greet others!',
          'Return a greeting message with the given name.',
        ],
        order: 0,
      },
      // === LEVEL 2: 1 quest per NPC ===
      {
        id: 'lvl2-princess-sum',
        levelNpcId: 'lvl2-princess',
        questId: 'quest-sum',
        dialogText: [
          'You have grown, young mage!',
          'Now learn to combine two numbers together.',
          'Add them and return the result.',
        ],
        order: 0,
      },
      {
        id: 'lvl2-dragon-max',
        levelNpcId: 'lvl2-dragon',
        questId: 'quest-max',
        dialogText: [
          'In my treasure hoard, I need to find the largest gem.',
          'Given an array of numbers, find the maximum.',
          'This knowledge will serve you well!',
        ],
        order: 0,
      },
      // === LEVEL 3: 2 quests per NPC (multi-quest mechanic) ===
      {
        id: 'lvl3-princess-reverse',
        levelNpcId: 'lvl3-princess',
        questId: 'quest-reverse',
        dialogText: [
          'My secret message got jumbled up!',
          'Can you reverse this text for me?',
        ],
        order: 0,
      },
      {
        id: 'lvl3-princess-palindrome',
        levelNpcId: 'lvl3-princess',
        questId: 'quest-palindrome',
        dialogText: [
          'Excellent work! Now for something trickier...',
          'Some words read the same forwards and backwards.',
          'Can you detect these magical palindromes?',
        ],
        order: 1,
      },
      {
        id: 'lvl3-dragon-gold',
        levelNpcId: 'lvl3-dragon',
        questId: 'quest-gold',
        dialogText: [
          'My treasure hoard contains many items...',
          'Count only the gold coins for me!',
        ],
        order: 0,
      },
      {
        id: 'lvl3-dragon-fizzbuzz',
        levelNpcId: 'lvl3-dragon',
        questId: 'quest-fizzbuzz',
        dialogText: [
          'Impressive! Now for the legendary FizzBuzz test.',
          'Many have tried, few have succeeded.',
          'Are you ready for this ancient challenge?',
        ],
        order: 1,
      },
      // === LEVEL 4: Wizard teaches factorial ===
      {
        id: 'lvl4-wizard-factorial',
        levelNpcId: 'lvl4-wizard',
        questId: 'quest-factorial',
        dialogText: [
          'I am Archmage Syntax, master of all programming arts.',
          'Today I shall teach you the factorial spell.',
          'Calculate n! where n! = n × (n-1) × ... × 1',
        ],
        order: 0,
      },
      // === LEVEL 5: Final challenge ===
      {
        id: 'lvl5-wizard-flatten',
        levelNpcId: 'lvl5-wizard',
        questId: 'quest-flatten',
        dialogText: [
          'You have come far, young mage.',
          'For your final test, flatten the nested arrays of chaos.',
          'Transform complexity into simplicity!',
        ],
        order: 0,
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding achievements...')

  // Seed achievements
  await db
    .insert(achievements)
    .values([
      {
        id: 'first_quest',
        name: 'First Quest Complete',
        description: 'Completed your first coding quest',
        icon: '🏆',
        xpReward: 25,
        criteriaJson: { type: 'quests_completed', count: 1 },
      },
      {
        id: 'perfect_solution',
        name: 'Perfect Solution',
        description: 'Solved a quest on your first try',
        icon: '⭐',
        xpReward: 50,
        criteriaJson: { type: 'perfect_solutions', count: 1 },
      },
      {
        id: 'five_quests',
        name: 'Quest Master',
        description: 'Completed 5 quests',
        icon: '🎯',
        xpReward: 100,
        criteriaJson: { type: 'quests_completed', count: 5 },
      },
      {
        id: 'first_level',
        name: 'Level Complete',
        description: 'Completed your first level',
        icon: '🗺️',
        xpReward: 75,
        criteriaJson: { type: 'levels_completed', count: 1 },
      },
      {
        id: 'three_levels',
        name: 'World Explorer',
        description: 'Completed 3 levels',
        icon: '🌍',
        xpReward: 200,
        criteriaJson: { type: 'levels_completed', count: 3 },
      },
      {
        id: 'streak_3',
        name: 'On Fire',
        description: 'Maintained a 3-day streak',
        icon: '🔥',
        xpReward: 50,
        criteriaJson: { type: 'streak', count: 3 },
      },
      {
        id: 'streak_7',
        name: 'Week Warrior',
        description: 'Maintained a 7-day streak',
        icon: '💪',
        xpReward: 150,
        criteriaJson: { type: 'streak', count: 7 },
      },
      {
        id: 'level_5',
        name: 'Rising Star',
        description: 'Reached player level 5',
        icon: '🌟',
        xpReward: 100,
        criteriaJson: { type: 'level', count: 5 },
      },
      {
        id: 'level_10',
        name: 'Code Wizard',
        description: 'Reached player level 10',
        icon: '🧙',
        xpReward: 250,
        criteriaJson: { type: 'level', count: 10 },
      },
    ])
    .onConflictDoNothing()

  console.log('Seeding cinematics...')

  // Seed cinematics (story dialogues, introduction)
  await db
    .insert(cinematics)
    .values([
      {
        id: 'intro',
        name: 'Welcome to Code Mage',
        description: 'Introduction to the world of Code Mage and basic programming concepts',
        triggerType: 'first_login',
        triggerLevelId: null,
        displayOrder: 1,
        scriptJson: [
          {
            speaker: 'princess',
            emotion: 'hello',
            position: 'right',
            text: 'Welcome, young mage! I am Princess Ada, guardian of the Code Realm.',
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'right',
            text: 'In this world, we solve problems with the power of code!',
          },
          {
            speaker: 'princess',
            emotion: 'help',
            position: 'right',
            text: 'Let me teach you the basics before you begin your adventure...',
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'right',
            text: 'A VARIABLE is like a magical box that stores a value. Look at this example:',
            codeExample: `// Variables store values
let health = 100;
let playerName = "Wizard";
let isAlive = true;

// You can change them later
health = health - 10;
console.log(health); // 90`,
            codeLanguage: 'javascript',
            highlightLines: [2, 3, 4], // Highlight the variable declarations
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'right',
            text: 'See? We created a box called "health" with 100 inside. Then we subtracted 10!',
            codeExample: `// Variables store values
let health = 100;
let playerName = "Wizard";
let isAlive = true;

// You can change them later
health = health - 10;
console.log(health); // 90`,
            codeLanguage: 'javascript',
            highlightLines: [7, 8], // Highlight the modification lines
          },
          {
            speaker: 'princess',
            emotion: 'hello',
            position: 'right',
            text: 'A FUNCTION is a reusable spell. You write it once, cast it whenever you need!',
            codeExample: `// A function is like a recipe
function greet(name) {
  return "Hello, " + name + "!";
}

// Call it with different inputs
greet("Ada");    // "Hello, Ada!"
greet("Wizard");   // "Hello, Hero!"`,
            codeLanguage: 'javascript',
            highlightLines: [2, 3, 4], // Highlight the function definition
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'right',
            text: 'Functions take inputs (arguments) and return results. Very powerful magic!',
            codeExample: `// A function is like a recipe
function greet(name) {
  return "Hello, " + name + "!";
}

// Call it with different inputs
greet("Ada");    // "Hello, Ada!"
greet("Wizard");   // "Hello, Hero!"`,
            codeLanguage: 'javascript',
            highlightLines: [7, 8], // Highlight the function calls
          },
          {
            speaker: 'princess',
            emotion: 'help',
            position: 'right',
            text: 'A LOOP repeats actions. Instead of writing code 100 times...',
            codeExample: `// A loop repeats code
for (let i = 0; i < 5; i++) {
  console.log("Cast spell #" + i);
}

// Output:
// Cast spell #0
// Cast spell #1
// Cast spell #2
// Cast spell #3
// Cast spell #4`,
            codeLanguage: 'javascript',
            highlightLines: [2, 3, 4], // Highlight the loop structure
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'right',
            text: 'With loops, you write it once and it runs as many times as you need!',
            codeExample: `// A loop repeats code
for (let i = 0; i < 5; i++) {
  console.log("Cast spell #" + i);
}

// Output:
// Cast spell #0
// Cast spell #1
// Cast spell #2
// Cast spell #3
// Cast spell #4`,
            codeLanguage: 'javascript',
            highlightLines: [7, 8, 9, 10, 11], // Highlight the output
          },
          {
            speaker: 'princess',
            emotion: 'thankful',
            position: 'right',
            text: 'Now you are ready to begin! Talk to characters to receive quests.',
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'right',
            text: 'Good luck, young mage! May your code always compile!',
          },
        ],
      },
      {
        id: 'level-2-intro',
        name: 'First Steps',
        description: 'Introduction to Level 2 and arrays',
        triggerType: 'level_enter',
        triggerLevelId: 'level-2',
        displayOrder: 2,
        scriptJson: [
          {
            speaker: 'princess',
            emotion: 'hello',
            position: 'left',
            text: 'You have completed your first challenges! Well done!',
          },
          {
            speaker: 'princess',
            emotion: 'happy',
            position: 'left',
            text: 'Now you will learn about ARRAYS - magical lists that can hold multiple values!',
          },
          {
            speaker: 'princess',
            emotion: 'help',
            position: 'left',
            text: 'An array looks like this: [1, 2, 3, 4, 5] - a collection of numbers.',
          },
          {
            speaker: 'princess',
            emotion: 'thankful',
            position: 'left',
            text: 'The mentors here will teach you how to work with arrays. Good luck!',
          },
        ],
      },
    ])
    .onConflictDoNothing()

  console.log('✅ Game data seeded successfully!')
}

main()
  .catch((err) => {
    console.error('Seed error:', err)
    process.exitCode = 1
  })
  .finally(() => {
    pool.end()
  })
