import type { KAPLAYCtx } from "kaplay";
import type { TileLayer, LoadedTilesetInfo } from "@/game/utils/tiledParser";
import { getTilesetForTileId } from "@/game/utils/tiledParser";

const TILE_SCALE = 8;

// Tiled uses high bits for flip/rotation flags
const FLIPPED_HORIZONTALLY_FLAG = 0x80000000;
const FLIPPED_VERTICALLY_FLAG = 0x40000000;
const FLIPPED_DIAGONALLY_FLAG = 0x20000000;
const TILE_ID_MASK = ~(FLIPPED_HORIZONTALLY_FLAG | FLIPPED_VERTICALLY_FLAG | FLIPPED_DIAGONALLY_FLAG);

export function renderLayer(
  k: KAPLAYCtx,
  layer: TileLayer,
  mapWidth: number,
  mapHeight: number,
  tileWidth: number,
  tileHeight: number,
  tilesets: LoadedTilesetInfo[],
  addCollision: boolean = false
): void {
  console.log(`Rendering layer: ${layer.name}, collision: ${addCollision}, tiles: ${layer.data.length}`);

  let renderedCount = 0;
  let errorCount = 0;

  for (let i = 0; i < layer.data.length; i++) {
    const rawTileId = layer.data[i];
    if (rawTileId === 0) continue; // Empty tile

    // Extract flip flags
    const flippedH = (rawTileId & FLIPPED_HORIZONTALLY_FLAG) !== 0;
    const flippedV = (rawTileId & FLIPPED_VERTICALLY_FLAG) !== 0;
    const flippedD = (rawTileId & FLIPPED_DIAGONALLY_FLAG) !== 0;

    // Mask out the flags to get the actual tile ID
    const tileId = rawTileId & TILE_ID_MASK;

    // Calculate tile position - ensure integer values to avoid sub-pixel gaps
    const tileX = Math.round((i % mapWidth) * tileWidth * TILE_SCALE);
    const tileY = Math.round(Math.floor(i / mapWidth) * tileHeight * TILE_SCALE);

    const tileInfo = getTilesetForTileId(tileId, tilesets);
    if (!tileInfo) {
      if (errorCount < 5) {
        console.warn(`No tileset found for tile ID: ${tileId} (raw: ${rawTileId})`);
      }
      errorCount++;
      continue;
    }

    try {
      // Apply flips using negative scale
      const scaleX = flippedH ? -TILE_SCALE : TILE_SCALE;
      const scaleY = flippedV ? -TILE_SCALE : TILE_SCALE;

      // When using negative scale, need to adjust anchor position
      const offsetX = flippedH ? tileWidth * TILE_SCALE : 0;
      const offsetY = flippedV ? tileHeight * TILE_SCALE : 0;

      const components: any[] = [
        k.sprite(tileInfo.tileset.name, { frame: tileInfo.localId }),
        k.pos(tileX + offsetX, tileY + offsetY),
        k.scale(scaleX, scaleY),
        k.anchor("topleft"),
      ];

      if (addCollision) {
        components.push(
          k.area(),
          k.body({ isStatic: true }),
          "obstacle"
        );
      }

      k.add(components);
      renderedCount++;
    } catch (error) {
      if (errorCount < 5) {
        console.error(`Error rendering tile ${tileId} at (${tileX}, ${tileY}):`, error);
      }
      errorCount++;
    }
  }

  console.log(`Layer ${layer.name}: rendered ${renderedCount} tiles, ${errorCount} errors`);
}
