import {
  npcsAtom,
  store,
  type NPC,
  type Quest,
  textBoxContentAtom,
  currentQuestAtom,
  isTextBoxVisibleAtom,
  currentDialogIndexAtom,
  codeEditorContentAtom,
} from '@/store';
import type { KAPLAYCtx } from 'kaplay';

// Helper to get the first available (not completed) quest for an NPC
function getActiveQuest(npcData: NPC): Quest | null {
  if (!npcData.quests || npcData.quests.length === 0) return null;
  
  // Find first non-completed quest, or fall back to first quest
  const activeQuest = npcData.quests.find(q => q.status !== 'completed');
  return activeQuest || npcData.quests[0];
}

// Spawn NPCs dynamically from store
export const spawnNPCs = (k: KAPLAYCtx) => {
  const npcs = store.get(npcsAtom);

  npcs.forEach((npcData: NPC) => {
    const npc = k.add([
      k.sprite(npcData.sprite, { anim: "down-idle" }),
      k.area(),
      k.body({ isStatic: true }),
      k.anchor("center"),
      k.pos(npcData.location.x, npcData.location.y),
      k.scale(8),
      "npc",
      { npcData },
    ]);

    npc.onCollide("player", (player) => {
      console.log(`${npcData.name} hit by player`);

      // Set direction-based animation
      if (player.direction.eq(k.vec2(0, -1))) {
        npc.play("down-idle");
      } else if (player.direction.eq(k.vec2(0, 1))) {
        npc.play("up-idle");
      } else if (player.direction.eq(k.vec2(1, 0))) {
        npc.play("left-idle");
      } else if (player.direction.eq(k.vec2(-1, 0))) {
        npc.play("right-idle");
      }

      // Get the active quest for this NPC
      const activeQuest = getActiveQuest(npcData);
      
      if (activeQuest) {
        // Set dialog text from quest's dialogText or fall back to description
        const dialogContent = activeQuest.dialogText || activeQuest.description;
        store.set(textBoxContentAtom, dialogContent);
        store.set(currentQuestAtom, activeQuest);
        
        // Pre-load starter code into editor
        if (activeQuest.starterCode) {
          store.set(codeEditorContentAtom, activeQuest.starterCode);
        }
      } else {
        // NPC has no quests, show generic dialog
        store.set(textBoxContentAtom, npcData.description || `${npcData.name} has nothing to say.`);
        store.set(currentQuestAtom, null);
      }
      
      store.set(isTextBoxVisibleAtom, true);
    });

    npc.onCollideEnd("player", () => {
      console.log(`Player moved away from ${npcData.name}`);
      store.set(isTextBoxVisibleAtom, false);
      // Reset dialog index when player moves away
      store.set(currentDialogIndexAtom, 0);
    });
  });
};