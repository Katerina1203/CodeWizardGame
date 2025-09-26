import kaplay from "kaplay";
import {
  store,
  isTextBoxVisibleAtom,
  textBoxContentAtom,
  npcsAtom,
  currentQuestAtom,
  type NPC
} from "@/store";
import playerAnimations from "./player/playerAnimations";
import playerController from "./player/playerController";
import npcAnimations from "./nonPlayableCharacters/npcAnimation";

const KaplayCtx = () => {
  const canvas = document.getElementById("game") as HTMLCanvasElement;
  // Make canvas focusable
  if (canvas && !canvas.hasAttribute('tabindex')) {
    canvas.setAttribute('tabindex', '0');
  }

  return kaplay({
    width: 1920,
    height: 1080,
    letterbox: true,
    global: false,
    debug: true, // put back to false in prod
    debugKey: "0",
    canvas: canvas,
    pixelDensity: devicePixelRatio,
  });
};

export const initGame = () => {
  const k = KaplayCtx();
  console.log(k.center);

  // Focus the game canvas initially so keyboard controls work
  const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
  if (gameCanvas) {
    gameCanvas.focus();
  }

  // Seting up the background
  k.loadSprite("background", "./TilesetFloor.png");
  k.add([
    k.sprite('background'),
    k.pos(0, 0),
    k.scale(8),
  ])
  
  npcAnimations(k);
  playerAnimations(k);
  playerController(k);

  // Spawn NPCs dynamically from store
  const spawnNPCs = () => {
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
      });
    });
  };

  // Wait for NPCs to be loaded in store, then spawn them
  const checkAndSpawnNPCs = () => {
    const npcs = store.get(npcsAtom);
    if (npcs.length > 0) {
      spawnNPCs();
    } else {
      // Retry after a short delay if NPCs aren't loaded yet
      setTimeout(checkAndSpawnNPCs, 50);
    }
  };

  checkAndSpawnNPCs();
};
