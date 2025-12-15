import type { KAPLAYCtx } from "kaplay";

export interface TilesetMetadata {
  name: string;
  tilesPerRow: number;
  tilesPerColumn: number;
  tileWidth: number;
  tileHeight: number;
}

export const TILESET_METADATA: Record<string, TilesetMetadata> = {
  TilesetFloor: { name: "TilesetFloor", tilesPerRow: 22, tilesPerColumn: 26, tileWidth: 16, tileHeight: 16 },
  TilesetNature: { name: "TilesetNature", tilesPerRow: 24, tilesPerColumn: 21, tileWidth: 16, tileHeight: 16 },
  TilesetHouse: { name: "TilesetHouse", tilesPerRow: 33, tilesPerColumn: 23, tileWidth: 16, tileHeight: 16 },
  TilesetDesert: { name: "TilesetDesert", tilesPerRow: 20, tilesPerColumn: 12, tileWidth: 16, tileHeight: 16 },
  TilesetElement: { name: "TilesetElement", tilesPerRow: 16, tilesPerColumn: 15, tileWidth: 16, tileHeight: 16 },
  TilesetWater: { name: "TilesetWater", tilesPerRow: 28, tilesPerColumn: 17, tileWidth: 16, tileHeight: 16 },
  TilesetVillageAbandoned: { name: "TilesetVillageAbandoned", tilesPerRow: 20, tilesPerColumn: 12, tileWidth: 16, tileHeight: 16 },
};

export async function loadTileset(k: KAPLAYCtx, tilesetName: string): Promise<void> {
  const metadata = TILESET_METADATA[tilesetName];
  if (!metadata) {
    console.warn(`Unknown tileset: ${tilesetName}`);
    return;
  }

  await k.loadSprite(tilesetName, `/tilesets/${tilesetName}.png`, {
    sliceX: metadata.tilesPerRow,
    sliceY: metadata.tilesPerColumn,
  });
}
