import type { NPC, UserStats, Achievement, LeaderboardEntry, Quest, Level, LevelProgress, CharacterType } from "@/store";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

// ==================== Game Init ====================

export type GameInitResponse = {
  currentLevel: {
    id: string;
    name: string;
    mapId: string;
    order: number;
    description?: string;
    status: string;
    questsCompleted: number;
    totalQuests: number;
  };
  npcs: NPC[];
  userStats: {
    totalXp: number;
    level: number;
    currentStreak: number;
  };
  levelProgress: {
    currentLevelOrder: number;
    totalLevels: number;
    levels: Array<{
      id: string;
      name: string;
      order: number;
      status: string;
      questsCompleted: number;
      totalQuests: number;
    }>;
  };
  isAuthenticated: boolean;
};

export async function fetchGameInit(): Promise<GameInitResponse> {
  const res = await fetch(`${BACKEND_URL}/api/game/init`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch game data");
  }

  return res.json();
}

// ==================== Levels ====================

export type LevelInfo = {
  id: string;
  name: string;
  mapId: string;
  order: number;
  description?: string;
  xpReward?: number;
  status: string;
  questsCompleted: number;
  totalQuests: number;
};

export type LevelsResponse = {
  levels: LevelInfo[];
};

export async function fetchLevels(): Promise<LevelsResponse> {
  const res = await fetch(`${BACKEND_URL}/api/game/levels`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch levels");
  }

  return res.json();
}

export type LevelDetailResponse = {
  level: LevelInfo;
  npcs: NPC[];
};

export async function fetchLevelById(levelId: string): Promise<LevelDetailResponse> {
  const res = await fetch(`${BACKEND_URL}/api/game/levels/${encodeURIComponent(levelId)}`, {
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 403) {
      throw new Error("Level is locked");
    }
    throw new Error("Failed to fetch level");
  }

  return res.json();
}

export async function enterLevel(levelId: string): Promise<LevelDetailResponse> {
  const res = await fetch(`${BACKEND_URL}/api/game/levels/${encodeURIComponent(levelId)}/enter`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 403) {
      throw new Error("Level is locked");
    }
    throw new Error("Failed to enter level");
  }

  return res.json();
}

// ==================== Quests ====================

export type QuestWithProgress = {
  id: string;
  name: string;
  description: string;
  starterCode?: string;
  xpReward: number;
  difficulty: string;
  skillCategory?: {
    id: string;
    name: string;
    icon?: string;
  } | null;
  status: string;
  attempts: number;
  xpEarned: number;
};

export type QuestsResponse = {
  quests: QuestWithProgress[];
};

export async function fetchQuests(): Promise<QuestsResponse> {
  const res = await fetch(`${BACKEND_URL}/api/game/quests`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch quests");
  }

  return res.json();
}

export async function fetchQuestById(questId: string): Promise<QuestWithProgress> {
  const res = await fetch(`${BACKEND_URL}/api/game/quests/${encodeURIComponent(questId)}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch quest");
  }

  return res.json();
}

// ==================== User Stats ====================

export type UserStatsResponse = {
  stats: UserStats;
  achievements: Achievement[];
};

export async function fetchUserStats(): Promise<UserStatsResponse> {
  const res = await fetch(`${BACKEND_URL}/api/user/stats`, {
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Not authenticated");
    }
    throw new Error("Failed to fetch user stats");
  }

  return res.json();
}

// ==================== User Progress ====================

export type UserProgressResponse = {
  progress: Array<{
    questId: string;
    status: string;
    attempts: number;
    xpEarned: number;
  }>;
};

export async function fetchUserProgress(): Promise<UserProgressResponse> {
  const res = await fetch(`${BACKEND_URL}/api/user/progress`, {
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Not authenticated");
    }
    throw new Error("Failed to fetch user progress");
  }

  return res.json();
}

// ==================== Streak ====================

export type StreakResponse = {
  currentStreak: number;
  longestStreak: number;
};

export async function updateStreak(): Promise<StreakResponse> {
  const res = await fetch(`${BACKEND_URL}/api/user/streak`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to update streak");
  }

  return res.json();
}

// ==================== Leaderboard ====================

export type LeaderboardResponse = {
  leaderboard: LeaderboardEntry[];
};

export async function fetchLeaderboard(limit = 10): Promise<LeaderboardResponse> {
  const res = await fetch(`${BACKEND_URL}/api/leaderboard?limit=${limit}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch leaderboard");
  }

  return res.json();
}

// ==================== Achievements ====================

export type AchievementsResponse = {
  achievements: Achievement[];
};

export async function fetchAchievements(): Promise<AchievementsResponse> {
  const res = await fetch(`${BACKEND_URL}/api/achievements`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch achievements");
  }

  return res.json();
}

// ==================== Skill Categories ====================

export type SkillCategory = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
};

export type SkillCategoriesResponse = {
  categories: SkillCategory[];
};

export async function fetchSkillCategories(): Promise<SkillCategoriesResponse> {
  const res = await fetch(`${BACKEND_URL}/api/game/skill-categories`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch skill categories");
  }

  return res.json();
}

// ==================== Character Selection ====================

export type CharacterResponse = {
  character: "hero" | "princess";
};

export type CharacterUpdateResponse = {
  character: "hero" | "princess";
  message: string;
};

export async function fetchCharacter(): Promise<CharacterResponse> {
  const res = await fetch(`${BACKEND_URL}/api/user/character`, {
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Not authenticated");
    }
    throw new Error("Failed to fetch character");
  }

  return res.json();
}

// User profile (includes isAdmin and character)
export type UserProfileResponse = {
  character: CharacterType;
  isAdmin: boolean;
};

export async function fetchUserProfile(): Promise<UserProfileResponse> {
  const res = await fetch(`${BACKEND_URL}/api/user/profile`, {
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Not authenticated");
    }
    throw new Error("Failed to fetch user profile");
  }

  return res.json();
}

export async function updateCharacter(character: "hero" | "princess"): Promise<CharacterUpdateResponse> {
  const res = await fetch(`${BACKEND_URL}/api/user/character`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ character }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Not authenticated");
    }
    if (res.status === 400) {
      throw new Error("Invalid character");
    }
    throw new Error("Failed to update character");
  }

  return res.json();
}

// ==================== Cinematics ====================

import type { CinematicMeta, Cinematic, PendingCinematic } from "@/store";

export type CinematicsListResponse = {
  cinematics: CinematicMeta[];
};

export type CinematicResponse = Cinematic;

export type PendingCinematicsResponse = {
  pending: PendingCinematic[];
};

export async function fetchCinematics(): Promise<CinematicsListResponse> {
  const res = await fetch(`${BACKEND_URL}/api/cinematics`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch cinematics");
  }

  return res.json();
}

export async function fetchCinematicById(cinematicId: string): Promise<CinematicResponse> {
  const res = await fetch(`${BACKEND_URL}/api/cinematics/${encodeURIComponent(cinematicId)}`, {
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("Cinematic not found");
    }
    throw new Error("Failed to fetch cinematic");
  }

  return res.json();
}

export async function fetchPendingCinematics(): Promise<PendingCinematicsResponse> {
  const res = await fetch(`${BACKEND_URL}/api/cinematics/pending`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch pending cinematics");
  }

  return res.json();
}

export async function markCinematicWatched(cinematicId: string): Promise<{ success: boolean }> {
  const res = await fetch(`${BACKEND_URL}/api/cinematics/${encodeURIComponent(cinematicId)}/watched`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Not authenticated");
    }
    if (res.status === 404) {
      throw new Error("Cinematic not found");
    }
    throw new Error("Failed to mark cinematic as watched");
  }

  return res.json();
}

// ==================== Admin API ====================

// Types for admin API
export type AdminLevel = {
  id: string;
  name: string;
  mapId: string;
  order: number;
  description?: string | null;
  xpReward: number;
  createdAt: string;
  npcCount?: number;
};

export type AdminNpc = {
  id: string;
  name: string;
  sprite: string;
  description?: string | null;
  dialogJson?: unknown;
  createdAt: string;
};

export type AdminQuest = {
  id: string;
  name: string;
  description: string;
  starterCode?: string | null;
  functionName: string;
  constraintsJson?: unknown;
  timeLimitMs: number;
  memoryLimitMb: number;
  xpReward: number;
  difficulty: string;
  skillCategoryId?: string | null;
  createdAt: string;
  testCount?: number;
};

export type AdminLevelNpc = {
  id: string;
  levelId: string;
  npcId: string;
  positionX: number;
  positionY: number;
  npcName?: string | null;
  npcSprite?: string | null;
  quests: Array<{
    id: string;
    levelNpcId: string;
    questId: string;
    dialogText?: unknown;
    order: number;
    questName?: string | null;
  }>;
};

export type AdminTreeLevel = AdminLevel & {
  npcs: AdminLevelNpc[];
};

export type AdminCinematic = {
  id: string;
  name: string;
  description?: string | null;
  triggerType: string;
  triggerLevelId?: string | null;
  scriptJson: unknown;
  displayOrder: number;
  createdAt: string;
};

// Admin API functions

async function adminFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND_URL}/api/admin${endpoint}`, {
    credentials: "include",
    ...options,
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error("Not authenticated");
    if (res.status === 403) throw new Error("Admin access required");
    throw new Error(`Admin API error: ${res.status}`);
  }

  return res.json();
}

// Levels
export async function adminGetLevels(): Promise<{ levels: AdminLevel[] }> {
  return adminFetch("/levels");
}

export async function adminCreateLevel(data: Partial<AdminLevel>): Promise<{ id: string }> {
  return adminFetch("/levels", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminUpdateLevel(id: string, data: Partial<AdminLevel>): Promise<{ message: string }> {
  return adminFetch(`/levels/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminDeleteLevel(id: string): Promise<{ message: string }> {
  return adminFetch(`/levels/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// NPCs
export async function adminGetNpcs(): Promise<{ npcs: AdminNpc[] }> {
  return adminFetch("/npcs");
}

export async function adminCreateNpc(data: Partial<AdminNpc>): Promise<{ id: string }> {
  return adminFetch("/npcs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminUpdateNpc(id: string, data: Partial<AdminNpc>): Promise<{ message: string }> {
  return adminFetch(`/npcs/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminDeleteNpc(id: string): Promise<{ message: string }> {
  return adminFetch(`/npcs/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Quests
export async function adminGetQuests(): Promise<{ quests: AdminQuest[] }> {
  return adminFetch("/quests");
}

export async function adminCreateQuest(data: Partial<AdminQuest>): Promise<{ id: string }> {
  return adminFetch("/quests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminUpdateQuest(id: string, data: Partial<AdminQuest>): Promise<{ message: string }> {
  return adminFetch(`/quests/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminDeleteQuest(id: string): Promise<{ message: string }> {
  return adminFetch(`/quests/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Quest Tests
export async function adminGetQuestTests(questId: string): Promise<{ tests: Array<{ id: string; questId: string; version: number; testsJson: unknown }> }> {
  return adminFetch(`/quest-tests/${encodeURIComponent(questId)}`);
}

export async function adminSaveQuestTests(data: { id?: string; questId: string; version: number; testsJson: unknown }): Promise<{ id: string }> {
  return adminFetch("/quest-tests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminDeleteQuestTests(id: string): Promise<{ message: string }> {
  return adminFetch(`/quest-tests/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Level NPCs
export async function adminGetLevelNpcs(levelId: string): Promise<{ levelNpcs: AdminLevelNpc[] }> {
  return adminFetch(`/level-npcs/${encodeURIComponent(levelId)}`);
}

export async function adminAddNpcToLevel(data: { levelId: string; npcId: string; positionX: number; positionY: number }): Promise<{ id: string }> {
  return adminFetch("/level-npcs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminUpdateLevelNpc(id: string, data: { positionX?: number; positionY?: number; npcId?: string }): Promise<{ message: string }> {
  return adminFetch(`/level-npcs/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminRemoveNpcFromLevel(id: string): Promise<{ message: string }> {
  return adminFetch(`/level-npcs/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Level NPC Quests
export async function adminAssignQuestToNpc(data: { levelNpcId: string; questId: string; dialogText?: unknown; order?: number }): Promise<{ id: string }> {
  return adminFetch("/level-npc-quests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminUpdateQuestAssignment(id: string, data: { dialogText?: unknown; order?: number }): Promise<{ message: string }> {
  return adminFetch(`/level-npc-quests/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminRemoveQuestFromNpc(id: string): Promise<{ message: string }> {
  return adminFetch(`/level-npc-quests/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Cinematics
export async function adminGetCinematics(): Promise<{ cinematics: AdminCinematic[] }> {
  return adminFetch("/cinematics");
}

export async function adminCreateCinematic(data: Partial<AdminCinematic>): Promise<{ id: string }> {
  return adminFetch("/cinematics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminUpdateCinematic(id: string, data: Partial<AdminCinematic>): Promise<{ message: string }> {
  return adminFetch(`/cinematics/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function adminDeleteCinematic(id: string): Promise<{ message: string }> {
  return adminFetch(`/cinematics/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Skill Categories & Achievements (read-only)
export async function adminGetSkillCategories(): Promise<{ categories: Array<{ id: string; name: string; description?: string; icon?: string }> }> {
  return adminFetch("/skill-categories");
}

export async function adminGetAchievements(): Promise<{ achievements: Array<{ id: string; name: string; description: string; icon?: string; xpReward: number }> }> {
  return adminFetch("/achievements");
}

// Full tree data
export async function adminGetTree(): Promise<{ tree: AdminTreeLevel[] }> {
  return adminFetch("/tree");
}
