import kaplay from "kaplay";
import { store, currentLevelAtom, npcsAtom, isBackgroundLoadedAtom, selectedCharacterAtom } from "@/store";
import playerAnimations from "./player/playerAnimations";
import npcAnimations from "./nonPlayableCharacters/npcAnimation";
import { createLevelScene } from "./scenes/levelScene";
import type { TiledMapData } from "./utils/tiledParser";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

const KaplayCtx = (canvas: HTMLCanvasElement) => {
  // Make canvas focusable
  if (!canvas.hasAttribute('tabindex')) {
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
    crisp: true, // Disable texture filtering for pixel-perfect rendering
  });
};

async function fetchMapJson(mapId: string): Promise<TiledMapData> {
  const response = await fetch(`${BACKEND_URL}/api/map/${mapId}/json`);
  if (!response.ok) {
    throw new Error(`Failed to fetch map: ${mapId}`);
  }
  return response.json();
}

export type GameCleanup = () => void;

export const initGame = (canvas: HTMLCanvasElement): GameCleanup => {
  const k = KaplayCtx(canvas);
  console.log("Kaplay initialized", k.center);

  // Focus the game canvas initially so keyboard controls work
  canvas.focus();

  let currentMapId: string | null = null;
  let intervalId: ReturnType<typeof setInterval> | null = null;
  let isDestroyed = false;
  const createdScenes = new Set<string>(); // Track which scenes we've created

  // Load all tilesets once at startup
  const loadAllTilesets = async () => {
    const { loadTileset } = await import("./utils/tilesetLoader");
    const tilesetNames = [
      "TilesetFloor",
      "TilesetNature",
      "TilesetHouse",
      "TilesetDesert",
      "TilesetElement",
      "TilesetWater",
      "TilesetVillageAbandoned"
    ];

    console.log("Loading all tilesets...");
    for (const name of tilesetNames) {
      if (isDestroyed) return; // Stop if cleanup was called
      await loadTileset(k, name);
      console.log(`Loaded tileset: ${name}`);
    }
    console.log("All tilesets loaded");
  };

  // Load sprite animations and tilesets once
  Promise.all([
    npcAnimations(k),
    playerAnimations(k),
    loadAllTilesets()
  ]).then(() => {
    if (isDestroyed) return; // Don't start interval if cleanup was called

    console.log("Sprite animations and tilesets loaded");

    // Watch for level changes
    intervalId = setInterval(async () => {
      if (isDestroyed) return; // Skip if cleanup was called

      const currentLevel = store.get(currentLevelAtom);

      if (currentLevel && currentLevel.mapId && currentLevel.mapId !== currentMapId) {
        currentMapId = currentLevel.mapId;

        console.log(`Level changed to: ${currentMapId}`);

        try {
          // Fetch map data
          const mapData = await fetchMapJson(currentMapId);

          if (isDestroyed) return; // Stop if cleanup was called during fetch

          const npcs = store.get(npcsAtom);
          const character = store.get(selectedCharacterAtom);

          const sceneName = `level-${currentMapId}`;

          // Only create scene if it hasn't been created yet
          if (!createdScenes.has(sceneName)) {
            console.log(`Creating new scene: ${sceneName}`);
            createLevelScene(k, sceneName);
            createdScenes.add(sceneName);
          } else {
            console.log(`Scene already exists, reusing: ${sceneName}`);
          }

          // Go to scene (auto-cleans previous scene)
          k.go(sceneName, { mapData, npcs, character });

          // Mark as loaded (for backward compatibility with UI)
          store.set(isBackgroundLoadedAtom, true);

          // Focus canvas
          setTimeout(() => {
            if (isDestroyed) return;
            canvas.focus();
            console.log('Canvas focused after scene load');
          }, 100);

        } catch (error) {
          console.error(`Failed to load level ${currentMapId}:`, error);
          // Reset currentMapId to allow retry on next interval
          currentMapId = null;
        }
      }
    }, 100);
  }).catch(err => {
    console.error("Error loading sprite animations:", err);
  });

  // Return cleanup function
  return () => {
    console.log("Cleaning up Kaplay instance");
    isDestroyed = true;

    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }

    try {
      k.quit();
    } catch (e) {
      console.warn("Error during Kaplay quit:", e);
    }
  };
};
