import { Hono } from 'hono'
import { cors } from 'hono/cors'
import path = require('path')
import fs = require('fs')
import sharp from 'sharp'

const app = new Hono()

// Enable CORS for frontend
app.use('/*', cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'], // Allow both common Vite ports
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowHeaders: ['Content-Type'],
}))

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

async function buildMapImage() {
  console.log('Starting map image generation...');

  // Load map data
  const mapPath = path.join(__dirname, '../data/basicMap.json');
  const mapData: MapData = JSON.parse(fs.readFileSync(mapPath, 'utf8'));

  const tileWidth = mapData.tilewidth;
  const tileHeight = mapData.tileheight;
  const mapWidth = mapData.width;
  const mapHeight = mapData.height;

  console.log(`Map size: ${mapWidth}x${mapHeight} tiles (${tileWidth}x${tileHeight}px each)`);

  // Load tilesets
  const tilesetFloorPath = path.join(__dirname, '../data/TilesetFloor.png');
  const tilesetNaturePath = path.join(__dirname, '../data/TilesetNature.png');

  const tilesetFloor = sharp(tilesetFloorPath);
  const tilesetNature = sharp(tilesetNaturePath);

  const floorMetadata = await tilesetFloor.metadata();
  const natureMetadata = await tilesetNature.metadata();

  console.log(`TilesetFloor: ${floorMetadata.width}x${floorMetadata.height}px`);
  console.log(`TilesetNature: ${natureMetadata.width}x${natureMetadata.height}px`);

  // Calculate tiles per row in each tileset
  const floorTilesPerRow = Math.floor(floorMetadata.width! / tileWidth);
  const natureTilesPerRow = Math.floor(natureMetadata.width! / tileWidth);

  // Extract all tiles from both tilesets
  const floorTiles = await extractTiles(tilesetFloorPath, tileWidth, tileHeight, floorTilesPerRow);
  const natureTiles = await extractTiles(tilesetNaturePath, tileWidth, tileHeight, natureTilesPerRow);

  console.log(`Extracted ${floorTiles.length} floor tiles and ${natureTiles.length} nature tiles`);

  // Create canvas for the final map
  const finalWidth = mapWidth * tileWidth;
  const finalHeight = mapHeight * tileHeight;

  console.log(`Creating final image: ${finalWidth}x${finalHeight}px`);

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

  // Process each layer
  for (const layer of mapData.layers) {
    console.log(`Processing layer: ${layer.name}`);

    const compositeImages: any[] = [];

    for (let i = 0; i < layer.data.length; i++) {
      const tileId = layer.data[i];

      if (tileId === 0) continue; // Empty tile

      const x = (i % mapWidth) * tileWidth;
      const y = Math.floor(i / mapWidth) * tileHeight;

      let tileBuffer: Buffer | null = null;

      // Determine which tileset this tile belongs to
      if (tileId >= 573) {
        // TilesetNature (firstgid: 573)
        const localId = tileId - 573;
        if (localId < natureTiles.length) {
          tileBuffer = natureTiles[localId];
        }
      } else if (tileId >= 1) {
        // TilesetFloor (firstgid: 1)
        const localId = tileId - 1;
        if (localId < floorTiles.length) {
          tileBuffer = floorTiles[localId];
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
  const outputPath = path.join(__dirname, '../data/baseMap.png');
  await currentImage.toFile(outputPath);

  console.log(`Map image saved to: ${outputPath}`);
  return outputPath;
}

async function extractTiles(
  tilesetPath: string,
  tileWidth: number,
  tileHeight: number,
  tilesPerRow: number
): Promise<Buffer[]> {
  const tileset = sharp(tilesetPath);
  const metadata = await tileset.metadata();
  const tilesetBuffer = await tileset.raw().toBuffer({ resolveWithObject: true });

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

// Build the map when the server starts
buildMapImage()
  .then(() => console.log('Map image generation complete!'))
  .catch(err => console.error('Error generating map:', err));

// Route to serve the generated background image
app.get('/api/takeBackground', async (c) => {
  try {
    const imagePath = path.join(__dirname, '../data/baseMap.png');

    // Check if the file exists
    if (!fs.existsSync(imagePath)) {
      return c.json({ error: 'Background image not found. Please generate it first.' }, 404);
    }

    // Read and serve the image
    const imageBuffer = fs.readFileSync(imagePath);

    return c.body(imageBuffer, 200, {
      'Content-Type': 'image/png',
      'Content-Disposition': 'inline; filename="baseMap.png"'
    });
  } catch (error) {
    console.error('Error serving background:', error);
    return c.json({ error: 'Failed to serve background image' }, 500);
  }
});

// Health check route
app.get('/', (c) => {
  return c.json({
    message: 'Kaplay Map Server',
    endpoints: {
      background: '/api/takeBackground'
    }
  });
});

export default app
