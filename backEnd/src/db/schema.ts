import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, boolean, index, integer, jsonb } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  character: text("character").default("hero").notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  currentLevelId: text("current_level_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

// ==================== SKILL CATEGORIES ====================
export const skillCategories = pgTable("skill_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ==================== QUESTS (updated with skill category & XP) ====================
export const quests = pgTable(
  "quests",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    starterCode: text("starter_code"),
    functionName: text("function_name").notNull(),
    constraintsJson: jsonb("constraints_json"),
    timeLimitMs: integer("time_limit_ms").notNull().default(2000),
    memoryLimitMb: integer("memory_limit_mb").notNull().default(256),
    xpReward: integer("xp_reward").notNull().default(100),
    difficulty: text("difficulty").notNull().default("beginner"), // beginner, intermediate, advanced
    skillCategoryId: text("skill_category_id").references(() => skillCategories.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("quests_name_idx").on(table.name), index("quests_skill_category_idx").on(table.skillCategoryId)],
);

// ==================== LEVELS ====================
export const levels = pgTable(
  "levels",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    mapId: text("map_id").notNull(), // References map image (lvl1, lvl2, etc.)
    order: integer("order").notNull(), // Progression order (1, 2, 3...)
    description: text("description"),
    xpReward: integer("xp_reward").notNull().default(100), // Bonus XP for completing level
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("levels_order_idx").on(table.order)],
);

// ==================== NPCs (base definition, positions are per-level) ====================
export const npcs = pgTable(
  "npcs",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    sprite: text("sprite").notNull(),
    description: text("description"),
    dialogJson: jsonb("dialog_json"), // Base dialog for the NPC
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
);

// ==================== LEVEL NPCS (NPC placements per level) ====================
export const levelNpcs = pgTable(
  "level_npcs",
  {
    id: text("id").primaryKey(),
    levelId: text("level_id")
      .notNull()
      .references(() => levels.id, { onDelete: "cascade" }),
    npcId: text("npc_id")
      .notNull()
      .references(() => npcs.id, { onDelete: "cascade" }),
    positionX: integer("position_x").notNull(),
    positionY: integer("position_y").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("level_npcs_level_idx").on(table.levelId),
    index("level_npcs_npc_idx").on(table.npcId),
  ],
);

// ==================== LEVEL NPC QUESTS (quest assignments per NPC per level) ====================
export const levelNpcQuests = pgTable(
  "level_npc_quests",
  {
    id: text("id").primaryKey(),
    levelNpcId: text("level_npc_id")
      .notNull()
      .references(() => levelNpcs.id, { onDelete: "cascade" }),
    questId: text("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    dialogText: jsonb("dialog_text"), // Quest-specific dialog for this level
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("level_npc_quests_level_npc_idx").on(table.levelNpcId),
    index("level_npc_quests_quest_idx").on(table.questId),
  ],
);

// ==================== USER LEVEL PROGRESS ====================
export const userLevelProgress = pgTable(
  "user_level_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    levelId: text("level_id")
      .notNull()
      .references(() => levels.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("locked"), // locked, unlocked, in_progress, completed
    questsCompleted: integer("quests_completed").notNull().default(0),
    totalQuests: integer("total_quests").notNull().default(0),
    unlockedAt: timestamp("unlocked_at"),
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("user_level_progress_user_idx").on(table.userId),
    index("user_level_progress_level_idx").on(table.levelId),
  ],
);

// ==================== NPC QUESTS (legacy - deprecated, use level_npc_quests) ====================
export const npcQuests = pgTable(
  "npc_quests",
  {
    id: text("id").primaryKey(),
    npcId: text("npc_id")
      .notNull()
      .references(() => npcs.id, { onDelete: "cascade" }),
    questId: text("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    dialogText: jsonb("dialog_text"), // Quest-specific dialog lines
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("npc_quests_npc_idx").on(table.npcId),
    index("npc_quests_quest_idx").on(table.questId),
  ],
);

// ==================== USER PROGRESS ====================
export const userProgress = pgTable(
  "user_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    questId: text("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("available"), // locked, available, in_progress, completed
    attempts: integer("attempts").notNull().default(0),
    bestSubmissionId: text("best_submission_id").references(() => submissions.id, { onDelete: "set null" }),
    xpEarned: integer("xp_earned").notNull().default(0),
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index("user_progress_user_idx").on(table.userId),
    index("user_progress_quest_idx").on(table.questId),
  ],
);

// ==================== USER STATS ====================
export const userStats = pgTable("user_stats", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  totalXp: integer("total_xp").notNull().default(0),
  level: integer("level").notNull().default(1),
  questsCompleted: integer("quests_completed").notNull().default(0),
  perfectSolutions: integer("perfect_solutions").notNull().default(0), // First-try accepted
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
});

// ==================== ACHIEVEMENTS ====================
export const achievements = pgTable("achievements", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon"),
  xpReward: integer("xp_reward").notNull().default(0),
  criteriaJson: jsonb("criteria_json"), // Unlock conditions
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ==================== USER ACHIEVEMENTS ====================
export const userAchievements = pgTable(
  "user_achievements",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id")
      .notNull()
      .references(() => achievements.id, { onDelete: "cascade" }),
    unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
  },
  (table) => [
    index("user_achievements_user_idx").on(table.userId),
    index("user_achievements_achievement_idx").on(table.achievementId),
  ],
);

export const questTests = pgTable(
  "quest_tests",
  {
    id: text("id").primaryKey(),
    questId: text("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    version: integer("version").notNull().default(1),
    testsJson: jsonb("tests_json").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("quest_tests_questId_idx").on(table.questId)],
);

export const submissions = pgTable(
  "submissions",
  {
    id: text("id").primaryKey(),
    questId: text("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    language: text("language").notNull(),
    code: text("code").notNull(),
    status: text("status").notNull(),
    runtimeMs: integer("runtime_ms"),
    resultJson: jsonb("result_json").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("submissions_questId_idx").on(table.questId), index("submissions_userId_idx").on(table.userId)],
);

// ==================== RELATIONS ====================

export const userRelations = relations(user, ({ one, many }) => ({
  sessions: many(session),
  accounts: many(account),
  submissions: many(submissions),
  progress: many(userProgress),
  stats: one(userStats),
  achievements: many(userAchievements),
  levelProgress: many(userLevelProgress),
  cinematics: many(userCinematics),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const skillCategoriesRelations = relations(skillCategories, ({ many }) => ({
  quests: many(quests),
}));

export const questsRelations = relations(quests, ({ one, many }) => ({
  tests: many(questTests),
  submissions: many(submissions),
  npcQuests: many(npcQuests),
  levelNpcQuests: many(levelNpcQuests),
  userProgress: many(userProgress),
  skillCategory: one(skillCategories, {
    fields: [quests.skillCategoryId],
    references: [skillCategories.id],
  }),
}));

export const questTestsRelations = relations(questTests, ({ one }) => ({
  quest: one(quests, {
    fields: [questTests.questId],
    references: [quests.id],
  }),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  quest: one(quests, {
    fields: [submissions.questId],
    references: [quests.id],
  }),
  user: one(user, {
    fields: [submissions.userId],
    references: [user.id],
  }),
}));

export const levelsRelations = relations(levels, ({ many }) => ({
  levelNpcs: many(levelNpcs),
  userLevelProgress: many(userLevelProgress),
  cinematics: many(cinematics),
}));

export const npcsRelations = relations(npcs, ({ many }) => ({
  npcQuests: many(npcQuests),
  levelNpcs: many(levelNpcs),
}));

export const levelNpcsRelations = relations(levelNpcs, ({ one, many }) => ({
  level: one(levels, {
    fields: [levelNpcs.levelId],
    references: [levels.id],
  }),
  npc: one(npcs, {
    fields: [levelNpcs.npcId],
    references: [npcs.id],
  }),
  quests: many(levelNpcQuests),
}));

export const levelNpcQuestsRelations = relations(levelNpcQuests, ({ one }) => ({
  levelNpc: one(levelNpcs, {
    fields: [levelNpcQuests.levelNpcId],
    references: [levelNpcs.id],
  }),
  quest: one(quests, {
    fields: [levelNpcQuests.questId],
    references: [quests.id],
  }),
}));

export const userLevelProgressRelations = relations(userLevelProgress, ({ one }) => ({
  user: one(user, {
    fields: [userLevelProgress.userId],
    references: [user.id],
  }),
  level: one(levels, {
    fields: [userLevelProgress.levelId],
    references: [levels.id],
  }),
}));

export const npcQuestsRelations = relations(npcQuests, ({ one }) => ({
  npc: one(npcs, {
    fields: [npcQuests.npcId],
    references: [npcs.id],
  }),
  quest: one(quests, {
    fields: [npcQuests.questId],
    references: [quests.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(user, {
    fields: [userProgress.userId],
    references: [user.id],
  }),
  quest: one(quests, {
    fields: [userProgress.questId],
    references: [quests.id],
  }),
  bestSubmission: one(submissions, {
    fields: [userProgress.bestSubmissionId],
    references: [submissions.id],
  }),
}));

export const userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(user, {
    fields: [userStats.userId],
    references: [user.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(user, {
    fields: [userAchievements.userId],
    references: [user.id],
  }),
  achievement: one(achievements, {
    fields: [userAchievements.achievementId],
    references: [achievements.id],
  }),
}));

// ==================== CINEMATICS ====================
export const cinematics = pgTable(
  "cinematics",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    triggerType: text("trigger_type").notNull().default("manual"), // first_login, level_enter, manual
    triggerLevelId: text("trigger_level_id").references(() => levels.id, { onDelete: "set null" }),
    scriptJson: jsonb("script_json").notNull(), // Array of dialogue frames
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("cinematics_trigger_type_idx").on(table.triggerType),
    index("cinematics_trigger_level_idx").on(table.triggerLevelId),
  ],
);

// ==================== USER CINEMATICS (tracking watched cinematics) ====================
export const userCinematics = pgTable(
  "user_cinematics",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    cinematicId: text("cinematic_id")
      .notNull()
      .references(() => cinematics.id, { onDelete: "cascade" }),
    watchedAt: timestamp("watched_at").defaultNow().notNull(),
  },
  (table) => [
    index("user_cinematics_user_idx").on(table.userId),
    index("user_cinematics_cinematic_idx").on(table.cinematicId),
  ],
);

export const cinematicsRelations = relations(cinematics, ({ one, many }) => ({
  triggerLevel: one(levels, {
    fields: [cinematics.triggerLevelId],
    references: [levels.id],
  }),
  userCinematics: many(userCinematics),
}));

export const userCinematicsRelations = relations(userCinematics, ({ one }) => ({
  user: one(user, {
    fields: [userCinematics.userId],
    references: [user.id],
  }),
  cinematic: one(cinematics, {
    fields: [userCinematics.cinematicId],
    references: [cinematics.id],
  }),
}));
