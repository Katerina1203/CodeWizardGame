import type { KAPLAYCtx } from "kaplay";
import type { TiledMapData } from "@/game/utils/tiledParser";
import type { NPC, CharacterType } from "@/store";
import { parseTilesets } from "@/game/utils/tiledParser";
import { renderLayer } from "./tileRenderer";
import playerController from "@/game/player/playerController";
import { spawnNPCs } from "@/game/nonPlayableCharacters/npcController";
import { store, npcsAtom } from "@/store";

export interface LevelSceneParams {
  mapData: TiledMapData;
  npcs: NPC[];
  character?: CharacterType;
}

export function createLevelScene(k: KAPLAYCtx, sceneName: string) {
  k.scene(sceneName, (params: LevelSceneParams) => {
    const { mapData, npcs, character = "hero" } = params;

    console.log(`Loading scene: ${sceneName}`, mapData);

    // Update NPCs in store
    store.set(npcsAtom, npcs);

    // Parse tilesets (already loaded at startup, just need metadata)
    const tilesets = parseTilesets(mapData);
    console.log("Using tilesets:", tilesets);

    // Render layers 0-1: Static background (no collision)
    const staticLayers = mapData.layers.slice(0, 2);
    for (const layer of staticLayers) {
      renderLayer(
        k,
        layer,
        mapData.width,
        mapData.height,
        mapData.tilewidth,
        mapData.tileheight,
        tilesets,
        false // no collision
      );
    }

    // Render layer 2: Collision layer
    if (mapData.layers.length >= 3) {
      renderLayer(
        k,
        mapData.layers[2],
        mapData.width,
        mapData.height,
        mapData.tilewidth,
        mapData.tileheight,
        tilesets,
        true // add collision
      );
    }

    // Calculate map bounds
    const mapPixelWidth = mapData.width * mapData.tilewidth * 8;
    const mapPixelHeight = mapData.height * mapData.tileheight * 8;
    const viewportWidth = k.width();
    const viewportHeight = k.height();

    const bounds = {
      playerMinX: 0,
      playerMaxX: mapPixelWidth,
      playerMinY: 0,
      playerMaxY: mapPixelHeight,
      cameraMinX: viewportWidth / 2,
      cameraMaxX: mapPixelWidth - viewportWidth / 2,
      cameraMinY: viewportHeight / 2,
      cameraMaxY: mapPixelHeight - viewportHeight / 2,
    };

    // Create player and spawn NPCs
    playerController(k, { bounds, character });
    spawnNPCs(k);

    console.log(`Scene ${sceneName} loaded successfully`);
  });
}
