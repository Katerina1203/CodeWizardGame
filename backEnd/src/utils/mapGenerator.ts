import * as path from 'path';
import * as fs from 'fs';
import sharp from 'sharp';

interface TileLayer {
  data: number[];
  height: number;
  width: number;
  name: string;
}

interface Tileset {
  firstgid: number;
  source: string;
}

interface MapData {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TileLayer[];
  tilesets: Tileset[];
}

interface MapObject {
  x: number;
  y: number;
  tileId: number;
}

interface MapGenerationResult {
  imagePath: string;
  objectsPath: string;
  objects: MapObject[];
}

/**
 * Extract tiles from a tileset image
 */
async function extractTiles(
  tilesetPath: string,
  tileWidth: number,
  tileHeight: number,
  tilesPerRow: number
): Promise<Buffer[]> {
  const tileset = sharp(tilesetPath);
  const metadata = await tileset.metadata();

  const tiles: Buffer[] = [];
  const totalTiles = Math.floor(metadata.width! / tileWidth) * Math.floor(metadata.height! / tileHeight);

  for (let i = 0; i < totalTiles; i++) {
    const col = i % tilesPerRow;
    const row = Math.floor(i / tilesPerRow);

    const tile = await sharp(tilesetPath)
      .extract({
        left: col * tileWidth,
        top: row * tileHeight,
        width: tileWidth,
        height: tileHeight
      })
      .png()
      .toBuffer();

    tiles.push(tile);
  }

  return tiles;
}

/**
 * Build a map image from a JSON map file and extract object coordinates
 */
export async function buildMapFromJson(jsonPath: string, outputPath: string): Promise<MapGenerationResult> {
  console.log(`Processing: ${jsonPath}`);

  // Load map data
  const mapData: MapData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  const tileWidth = mapData.tilewidth;
  const tileHeight = mapData.tileheight;
  const mapWidth = mapData.width;
  const mapHeight = mapData.height;

  console.log(`  Map size: ${mapWidth}x${mapHeight} tiles (${tileWidth}x${tileHeight}px each)`);
  console.log(`  Total layers: ${mapData.layers.length}`);

  // Load all tilesets referenced in the map
  const dataDir = path.dirname(jsonPath);
  const tilesetData: Map<number, Buffer[]> = new Map();

  for (const tileset of mapData.tilesets) {
    // Extract tileset name from source (e.g., "TilesetFloor.tsx" -> "TilesetFloor.png")
    const tilesetName = tileset.source.replace('.tsx', '.png');
    const tilesetPath = path.join(dataDir, tilesetName);

    if (!fs.existsSync(tilesetPath)) {
      console.warn(`  Warning: Tileset not found: ${tilesetPath}`);
      continue;
    }

    const tilesetImage = sharp(tilesetPath);
    const metadata = await tilesetImage.metadata();
    const tilesPerRow = Math.floor(metadata.width! / tileWidth);

    console.log(`  Loading tileset: ${tilesetName} (firstgid: ${tileset.firstgid})`);

    const tiles = await extractTiles(tilesetPath, tileWidth, tileHeight, tilesPerRow);
    tilesetData.set(tileset.firstgid, tiles);
  }

  // Create canvas for the final map
  const finalWidth = mapWidth * tileWidth;
  const finalHeight = mapHeight * tileHeight;

  console.log(`  Creating final image: ${finalWidth}x${finalHeight}px`);

  // Create base transparent image
  const canvas = await sharp({
    create: {
      width: finalWidth,
      height: finalHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  }).png().toBuffer();

  let currentImage = sharp(canvas);

  // Process only the first TWO layers for the image
  const imageLayers = mapData.layers.slice(0, 2);
  console.log(`  Processing ${imageLayers.length} layers for image`);

  for (const layer of imageLayers) {
    console.log(`    - Compositing layer: ${layer.name}`);

    const compositeImages: any[] = [];

    for (let i = 0; i < layer.data.length; i++) {
      const tileId = layer.data[i];

      if (tileId === 0) continue; // Empty tile

      const x = (i % mapWidth) * tileWidth;
      const y = Math.floor(i / mapWidth) * tileHeight;

      let tileBuffer: Buffer | null = null;

      // Find which tileset this tile belongs to
      const sortedTilesets = Array.from(tilesetData.entries()).sort((a, b) => b[0] - a[0]);

      for (const [firstgid, tiles] of sortedTilesets) {
        if (tileId >= firstgid) {
          const localId = tileId - firstgid;
          if (localId < tiles.length) {
            tileBuffer = tiles[localId];
            break;
          }
        }
      }

      if (tileBuffer) {
        compositeImages.push({
          input: tileBuffer,
          top: y,
          left: x
        });
      }
    }

    // Composite all tiles for this layer
    if (compositeImages.length > 0) {
      const layerBuffer = await currentImage.composite(compositeImages).png().toBuffer();
      currentImage = sharp(layerBuffer);
    }
  }

  // Save the final image
  await currentImage.toFile(outputPath);
  console.log(`  ✓ Saved image: ${outputPath}`);

  // Extract coordinates from the THIRD layer (index 2) if it exists
  const objects: MapObject[] = [];

  if (mapData.layers.length >= 3) {
    const objectLayer = mapData.layers[2];
    console.log(`  Extracting objects from layer: ${objectLayer.name}`);

    for (let i = 0; i < objectLayer.data.length; i++) {
      const tileId = objectLayer.data[i];

      if (tileId === 0) continue; // Empty tile

      const x = i % mapWidth;
      const y = Math.floor(i / mapWidth);

      objects.push({ x, y, tileId });
    }

    console.log(`  ✓ Found ${objects.length} objects`);
  } else {
    console.log(`  No object layer found (only ${mapData.layers.length} layers)`);
  }

  // Save objects to JSON file
  const objectsPath = outputPath.replace('.png', '-objects.json');
  fs.writeFileSync(objectsPath, JSON.stringify(objects, null, 2), 'utf8');
  console.log(`  ✓ Saved objects: ${objectsPath}`);

  return {
    imagePath: outputPath,
    objectsPath,
    objects
  };
}

/**
 * Process all JSON map files in the data directory
 * Always regenerates maps on server start (no skip logic)
 */
export async function processAllMaps(dataDir: string): Promise<void> {
  console.log('=== Map Generator ===');
  console.log(`Scanning directory: ${dataDir}\n`);

  // Get all JSON files in the data directory (excluding -objects.json files)
  const files = fs.readdirSync(dataDir);
  const jsonFiles = files.filter(f => f.endsWith('.json') && !f.endsWith('-objects.json'));

  if (jsonFiles.length === 0) {
    console.log('No JSON map files found.');
    return;
  }

  console.log(`Found ${jsonFiles.length} JSON map file(s)\n`);

  for (const jsonFile of jsonFiles) {
    const jsonPath = path.join(dataDir, jsonFile);
    const pngFile = jsonFile.replace('.json', '.png');
    const pngPath = path.join(dataDir, pngFile);

    try {
      const result = await buildMapFromJson(jsonPath, pngPath);
      console.log(`✓ ${jsonFile}: ${result.objects.length} objects extracted\n`);
    } catch (error) {
      console.error(`✗ Error processing ${jsonFile}:`, error);
    }
  }

  console.log('=== Map generation complete ===\n');
}
