import {
  npcsAtom,
  store,
  type NPC,
  textBoxContentAtom,
  currentQuestAtom,
  isTextBoxVisibleAtom,
  currentDialogIndexAtom
} from '@/store';
import type { KAPLAYCtx } from 'kaplay' 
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

        // Set dialog text, current quest, and show text box
        store.set(textBoxContentAtom, npcData.quest.dialogText || npcData.quest.description);
        store.set(currentQuestAtom, npcData.quest);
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