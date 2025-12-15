import { Hono } from 'hono'
import { cors } from 'hono/cors'
import * as path from 'path'
import * as fs from 'fs'
import { auth } from '@/lib/auth'
import { judgeRoutes } from './judge/routes'
import { gameRoutes } from './game/routes'
import { userRoutes } from './user/routes'
import { cinematicRoutes } from './cinematics/routes'
import { adminRoutes } from './admin/routes'
const app = new Hono()

// Enable CORS for frontend - MUST be before routes
app.use('/*', cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'], // Allow common Vite ports
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
  credentials: true, // Allow credentials (cookies) for auth
}))

// Auth routes - must come after CORS
app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

// Judge routes (code submission)
app.route('/api/judge', judgeRoutes);

// Game routes (NPCs, quests, init)
app.route('/api/game', gameRoutes);

// User routes (stats, progress, leaderboard, achievements)
app.route('/api/user', userRoutes);
app.route('/api', userRoutes); // Also mount at /api for /api/leaderboard and /api/achievements

// Cinematic routes (story dialogues, intro)
app.route('/api/cinematics', cinematicRoutes);

// Admin routes (CRUD for all game entities)
app.route('/api/admin', adminRoutes);

console.log('Server ready!\n');

// Route to serve a specific map image by name
app.get('/api/map/:mapName', async (c) => {
  try {
    const mapName = c.req.param('mapName');
    const imagePath = path.join(__dirname, '../data', `${mapName}.png`);

    // Check if the file exists
    if (!fs.existsSync(imagePath)) {
      return c.json({ error: `Map '${mapName}' not found. Available maps can be listed via /api/maps` }, 404);
    }

    // Read and serve the image
    const imageBuffer = fs.readFileSync(imagePath);

    return c.body(imageBuffer, 200, {
      'Content-Type': 'image/png',
      'Content-Disposition': `inline; filename="${mapName}.png"`
    });
  } catch (error) {
    console.error('Error serving map:', error);
    return c.json({ error: 'Failed to serve map image' }, 500);
  }
});

// Legacy route for backwards compatibility
app.get('/api/takeBackground', async (c) => {
  return c.redirect('/api/map/basicMap');
});

// Route to list all available maps
app.get('/api/maps', async (c) => {
  try {
    const dataDir = path.join(__dirname, '../data');
    const files = fs.readdirSync(dataDir);
    const pngFiles = files.filter(f => f.endsWith('.png'));
    const maps = pngFiles.map(f => f.replace('.png', ''));

    return c.json({ maps });
  } catch (error) {
    console.error('Error listing maps:', error);
    return c.json({ error: 'Failed to list maps' }, 500);
  }
});

// Route to serve Tiled JSON map data
app.get('/api/map/:mapId/json', async (c) => {
  try {
    const mapId = c.req.param('mapId');
    const jsonPath = path.join(__dirname, '../data', `${mapId}.json`);

    if (!fs.existsSync(jsonPath)) {
      return c.json({ error: `Map JSON '${mapId}' not found` }, 404);
    }

    const mapData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return c.json(mapData);
  } catch (error) {
    console.error('Error serving map JSON:', error);
    return c.json({ error: 'Failed to serve map JSON' }, 500);
  }
});

// Health check route
app.get('/', (c) => {
  return c.json({
    message: 'Kaplay Map Server',
    endpoints: {
      'Get map by name': '/api/map/:mapName',
      'List all maps': '/api/maps',
      'Legacy background': '/api/takeBackground'
    }
  });
});

export default app
