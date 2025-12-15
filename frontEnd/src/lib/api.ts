import type { NPC, UserStats, Achievement, LeaderboardEntry, Quest, Level, LevelProgress } from "@/store";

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
