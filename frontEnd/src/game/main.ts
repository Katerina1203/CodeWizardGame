import kaplay from "kaplay";
import { store, npcsAtom } from "@/store";
import playerAnimations from "./player/playerAnimations";
import playerController from "./player/playerController";
import npcAnimations from "./nonPlayableCharacters/npcAnimation";
import { spawnNPCs } from "./nonPlayableCharacters/npcController";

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

  // Wait for NPCs to be loaded in store, then spawn them
  const checkAndSpawnNPCs = () => {
    const npcs = store.get(npcsAtom);
    if (npcs.length > 0) {
      spawnNPCs(k);
    } else {
      // Retry after a short delay if NPCs aren't loaded yet
      setTimeout(checkAndSpawnNPCs, 50);
    }
  };

  checkAndSpawnNPCs();
};
