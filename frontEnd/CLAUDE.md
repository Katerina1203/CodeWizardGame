# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a game-based coding tutorial application built with React, TypeScript, and the Kaplay game engine. The project combines an interactive 2D game with a React UI overlay to create coding challenges presented by NPCs.

## Development Commands

```bash
# Start development server with HMR
npm run dev

# Build for production (runs TypeScript check first)
npm run build

# Lint the codebase
npm run lint

# Preview production build
npm run preview
```

## Architecture

### Dual Rendering System

The application uses a unique dual-canvas architecture:

1. **React UI Layer** (`#root` element): Handles UI overlays like text boxes, dialog, and mission descriptions using React with Tailwind CSS
2. **Kaplay Game Canvas** (`#game` element): Renders the game world using the Kaplay engine

Both layers are mounted in parallel by `src/main.tsx`:
- React app renders to `#root`
- `initGame()` initializes the Kaplay canvas targeting `#game`

### State Management

Global state is managed through **Jotai** with a centralized store (`src/store/index.ts`):

- `isTextBoxVisibleAtom`: Controls text box visibility
- `textBoxContentAtom`: Stores dialog/quest content
- The store is shared between React and Kaplay contexts

**Important**: To update state from Kaplay code, import and use the store directly:

```typescript
import { store, isTextBoxVisibleAtom } from '@/store';
store.set(isTextBoxVisibleAtom, true);
```

### Game Architecture

Game initialization happens in `src/game/main.ts`:

1. **KaplayCtx()**: Creates the Kaplay instance with fixed 1920x1080 resolution and letterbox mode
2. **initGame()**: Sets up sprites, backgrounds, NPCs, player, and collision handlers

**Player System** (`src/game/player/`):
- `playerAnimations.ts`: Loads the hero sprite sheet and defines directional animations
- `playerController.ts`: Handles keyboard input, movement, and animation state
- Player uses diagonal movement compensation via `DIAGONAL_FACTOR`

**NPC System** (`src/game/nonPlayableCharacters/`):
- `npcAnimation.ts`: Loads NPC sprites (princess, dragon)
- NPCs use collision detection to trigger dialog when player approaches

### Project Structure

```
src/
├── game/           # Kaplay game logic
│   ├── main.ts                    # Game initialization
│   ├── player/                    # Player character system
│   └── nonPlayableCharacters/     # NPC management
├── store/          # Jotai global state atoms
├── components/     # React UI components
├── constants/      # Game constants and mock data
├── lib/            # Utility functions
├── UI.tsx          # Main React UI overlay component
└── main.tsx        # Application entry point
```

### Key Patterns

**Path Aliases**: Use `@/*` to reference `src/*` (configured in tsconfig.json and vite.config.ts)

**Collision Detection**: NPCs use Kaplay's collision system with direction-aware interactions:
```typescript
princess.onCollide("player", (player) => {
  if (player.direction.eq(k.vec2(0, -1))) {
    // Player approaching from below
  }
});
```

**Animation Management**: Animations are keyed by direction and state (e.g., "down-idle", "up", "left")

**Mock Data**: Quest and NPC data currently lives in `src/constants/mockData.ts` with a structure for dialogs, quests, and coding assignments

## Technology Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Game Engine**: Kaplay (v3001+)
- **State Management**: Jotai
- **Styling**: Tailwind CSS v4 + Framer Motion
- **UI Components**: Radix UI primitives with class-variance-authority
- **Linting**: ESLint with TypeScript and React plugins

## TypeScript Configuration

Project uses TypeScript project references:
- `tsconfig.app.json`: Main application code
- `tsconfig.node.json`: Vite config and build scripts
- Base config enables `@/*` path aliases

## Assets

Game assets are in `public/`:
- Sprite sheets: `hero.png`, `princess.png`, `dragon.png`, tile sets
- Custom font: `gameboy.ttf` (referenced in UI components)

All sprites use 4x7 slice grids for character animations.
