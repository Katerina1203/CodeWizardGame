import { atom, createStore } from "jotai";
import { z } from "zod";

export const store = createStore();

// Auth schemas (matching Better Auth structure)
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable().optional(),
  emailVerified: z.boolean().optional(),
  image: z.string().nullable().optional(),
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

export const isTextBoxVisibleAtom = atom(false);
export const textBoxContentAtom = atom<string | string[]>("");
export const currentDialogIndexAtom = atom(0);
export const isCodeEditorVisibleAtom = atom(false);
export const codeEditorContentAtom = atom("");
export const currentQuestAtom = atom<NPC["quest"] | null>(null);
export const backgroundImageUrlAtom = atom<string | null>(null);
export const isBackgroundLoadedAtom = atom(false);

export type NPC = {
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

export const npcsAtom = atom<NPC[]>([]);

// Auth atoms
export const userAtom = atom<User | null>(null);
export const sessionAtom = atom<Session | null>(null);
export const isAuthenticatedAtom = atom((get) => get(userAtom) !== null);
export const authLoadingAtom = atom(true);