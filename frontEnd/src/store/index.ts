import { atom, createStore } from "jotai";
import { z } from "zod";

export const store = createStore();

// Available character types
export type CharacterType = "hero" | "princess" | "bear-mask-boy" | "girl" | "person" | "witch";
export const AVAILABLE_CHARACTERS: CharacterType[] = ["hero", "princess", "bear-mask-boy", "girl", "person", "witch"];

// Auth schemas (matching Better Auth structure)
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable().optional(),
  emailVerified: z.boolean().optional(),
  image: z.string().nullable().optional(),
  character: z.enum(["hero", "princess", "bear-mask-boy", "girl", "person", "witch"]).optional().default("hero"),
  isAdmin: z.boolean().optional().default(false),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

export const sessionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  expiresAt: z.date().or(z.string()),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
});

export type User = z.infer<typeof userSchema>;
export type Session = z.infer<typeof sessionSchema>;

// ==================== Game Types ====================

// Quest type from API
export type Quest = {
  questId: string;
  name: string;
  description: string;
  dialogText?: string | string[];
  starterCode?: string;
  xpReward: number;
  difficulty: string;
  status: "locked" | "available" | "in_progress" | "completed";
  attempts: number;
};

// NPC type from API (level-based structure)
export type NPC = {
  id: string;
  name: string;
  sprite: string;
  description?: string;
  location: { x: number; y: number };
  dialog?: Array<{
    text: string;
    options: Array<{ text: string; action: string }>;
  }>;
  quests: Quest[];
};

// Legacy NPC type for backward compatibility with game engine
export type LegacyNPC = {
  name: string;
  description: string;
  location: { x: number; y: number };
  type: string;
  sprite: string;
  dialog: Array<{
    text: string;
    options: Array<{ text: string; action: string }>;
  }>;
  quest: {
    name: string;
    description: string;
    dialogText?: string | string[];
    assignment: string;
    type: string;
  };
};

// User stats type
export type UserStats = {
  totalXp: number;
  level: number;
  questsCompleted: number;
  perfectSolutions: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveAt?: string | null;
};

// Achievement type
export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon?: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string | null;
};

// Leaderboard entry type
export type LeaderboardEntry = {
  rank: number;
  userId: string;
  name: string;
  totalXp: number;
  level: number;
  questsCompleted: number;
};

// Progress update from judge
export type ProgressUpdate = {
  questCompleted: boolean;
  xpEarned: number;
  totalXp: number;
  newLevel?: number;
  achievementsUnlocked: string[];
  isPerfect: boolean;
  levelCompleted?: boolean;
  nextLevelUnlocked?: boolean;
  levelXpBonus?: number;
};

// Level type from API
export type Level = {
  id: string;
  name: string;
  mapId: string;
  order: number;
  description?: string;
  xpReward?: number;
  status: "locked" | "unlocked" | "in_progress" | "completed";
  questsCompleted: number;
  totalQuests: number;
};

// Level progress summary
export type LevelProgress = {
  currentLevelOrder: number;
  totalLevels: number;
  levels: Level[];
};

// ==================== Game State Atoms ====================

export const isTextBoxVisibleAtom = atom(false);
export const textBoxContentAtom = atom<string | string[]>("");
export const currentDialogIndexAtom = atom(0);
export const isCodeEditorVisibleAtom = atom(false);
export const codeEditorContentAtom = atom("");
export const currentQuestAtom = atom<Quest | null>(null);
export const backgroundImageUrlAtom = atom<string | null>(null);
export const isBackgroundLoadedAtom = atom(false);

// NPCs from API
export const npcsAtom = atom<NPC[]>([]);

// Legacy NPCs for game engine (converted from API NPCs)
export const legacyNpcsAtom = atom<LegacyNPC[]>((get) => {
  const npcs = get(npcsAtom);
  return npcs.flatMap((npc) =>
    npc.quests.map((quest) => ({
      name: npc.name,
      description: npc.description ?? "",
      location: npc.location,
      type: "npc",
      sprite: npc.sprite,
      dialog: npc.dialog ?? [],
      quest: {
        name: quest.questId,
        description: quest.description,
        dialogText: quest.dialogText,
        assignment: quest.starterCode ?? "",
        type: "quest",
      },
    }))
  );
});

// User stats atom
export const userStatsAtom = atom<UserStats | null>(null);

// Quest progress map (questId -> progress)
export const questProgressAtom = atom<Map<string, { status: string; attempts: number; xpEarned: number }>>(
  new Map()
);

// Achievements
export const achievementsAtom = atom<Achievement[]>([]);

// Leaderboard
export const leaderboardAtom = atom<LeaderboardEntry[]>([]);

// Game loading state
export const gameLoadingAtom = atom(true);

// Last progress update (for showing notifications)
export const lastProgressUpdateAtom = atom<ProgressUpdate | null>(null);

// Level completion modal
export const showLevelCompleteModalAtom = atom(false);
export const completedLevelInfoAtom = atom<{ levelName: string; xpBonus: number; nextLevelId?: string } | null>(null);

// ==================== Level Atoms ====================

// Current level being played
export const currentLevelAtom = atom<Level | null>(null);

// All levels with progress
export const allLevelsAtom = atom<Level[]>([]);

// Level progress summary
export const levelProgressAtom = atom<LevelProgress | null>(null);

// ==================== Auth Atoms ====================

export const userAtom = atom<User | null>(null);
export const sessionAtom = atom<Session | null>(null);
export const isAuthenticatedAtom = atom((get) => get(userAtom) !== null);
export const isAdminAtom = atom((get) => get(userAtom)?.isAdmin === true);
export const authLoadingAtom = atom(true);

// ==================== Character Selection Atom ====================

// Selected character for the game (defaults to hero, syncs with user preference)
export const selectedCharacterAtom = atom<CharacterType>("hero");

// ==================== Cinematic Types and Atoms ====================

// Dialogue frame in a cinematic script
export type DialogueFrame = {
  speaker: string;
  emotion: string;
  position: "left" | "right";
  text: string;
  flip?: boolean;
  codeExample?: string; // Optional code to display in read-only editor
  codeLanguage?: string; // Language for syntax highlighting (default: javascript)
  highlightLines?: number[]; // Lines to highlight (1-indexed)
};

// Cinematic metadata (for listing)
export type CinematicMeta = {
  id: string;
  name: string;
  description?: string;
  triggerType: "first_login" | "level_enter" | "manual";
  watched: boolean;
  displayOrder: number;
};

// Full cinematic with script
export type Cinematic = {
  id: string;
  name: string;
  description?: string;
  triggerType: "first_login" | "level_enter" | "manual";
  triggerLevelId?: string | null;
  script: DialogueFrame[];
};

// Pending cinematic (for auto-trigger)
export type PendingCinematic = {
  id: string;
  name: string;
  triggerType: "first_login" | "level_enter";
  triggerLevelId?: string | null;
};

// Active cinematic being played
export const activeCinematicAtom = atom<Cinematic | null>(null);

// Queue of pending cinematics to show
export const cinematicQueueAtom = atom<PendingCinematic[]>([]);

// Whether a cinematic is currently playing
export const isCinematicPlayingAtom = atom((get) => get(activeCinematicAtom) !== null);

// Current frame index in active cinematic
export const cinematicFrameIndexAtom = atom(0);