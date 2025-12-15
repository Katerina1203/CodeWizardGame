export interface TiledMapData {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TileLayer[];
  tilesets: TilesetReference[];
}

export interface TileLayer {
  data: number[];
  width: number;
  height: number;
  name: string;
  id: number;
}

export interface TilesetReference {
  firstgid: number;
  source: string; // "TilesetFloor.tsx"
}

export interface LoadedTilesetInfo {
  firstgid: number;
  name: string;
}

export function parseTilesets(mapData: TiledMapData): LoadedTilesetInfo[] {
  return mapData.tilesets.map(ts => ({
    firstgid: ts.firstgid,
    name: ts.source.replace('.tsx', ''),
  }));
}

export function getTilesetForTileId(
  tileId: number,
  tilesets: LoadedTilesetInfo[]
): { tileset: LoadedTilesetInfo; localId: number } | null {
  const sorted = [...tilesets].sort((a, b) => b.firstgid - a.firstgid);

  for (const tileset of sorted) {
    if (tileId >= tileset.firstgid) {
      return {
        tileset,
        localId: tileId - tileset.firstgid
      };
    }
  }

  return null;
}
