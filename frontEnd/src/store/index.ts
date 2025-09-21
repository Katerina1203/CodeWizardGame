import { atom, createStore } from "jotai";

export const store = createStore();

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