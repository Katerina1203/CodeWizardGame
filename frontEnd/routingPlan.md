# Routing Implementation Plan

## Current State
- Canvas element (`#game`) is in `index.html`
- Game initializes in `main.tsx` on app load
- React app renders UI overlay components (TextBox, CodeEditor)
- No routing - everything is on a single page

## Proposed Route Structure

```
/                    → Hero/Landing Page
/login              → Login/Register Page
/game               → Game Screen (with canvas)
/stats              → Statistics Page
/account            → Account Info/Settings
```

---

## Key Technical Challenges

### 1. Canvas Element Management
**Problem:** Canvas is currently in `index.html` and game initializes immediately.

**Proposed Solution:**
- Remove `<canvas id="game">` from `index.html`
- Create a `GamePage` component that:
  - Dynamically creates the canvas element
  - Initializes the game when the component mounts
  - Cleans up/destroys the game when component unmounts

**Question:** Should we preserve game state when navigating away from the game page, or restart fresh each time?
- Option A: Preserve state (keep game running in background)
- Option B: Clean restart (destroy game instance on unmount)

---

### 2. Authentication Flow

**Questions:**

1. **Should certain routes be protected (require login)?**
   - `/game` - protected? (recommended: yes)
   - `/stats` - protected? (recommended: yes)
   - `/account` - protected? (recommended: yes)
   - `/` (hero) - public (recommended: yes)
   - `/login` - public (recommended: yes)

2. **After successful login, where should users be redirected?**
   - Option A: Directly to `/game`
   - Option B: Back to hero page with "Play Now" button
   - Option C: To a dashboard/stats page first

3. **What happens if a logged-in user visits `/`?**
   - Option A: Show hero page with "Play Now" (instead of login)
   - Option B: Auto-redirect to `/game`
   - Option C: Show a different "logged-in" version of hero

---

### 3. Layout Structure

**Questions:**

1. **Should the game be fullscreen or have a persistent nav/header?**
   - Option A: Game is fullscreen (no navigation visible during gameplay)
   - Option B: Small header/nav bar visible at top during game
   - Option C: Collapsible nav (can hide/show)

2. **Where should navigation be accessible?**
   - Hero page: Show full navigation in header
   - Login page: Minimal nav (just logo + back to home)
   - Game page: In-game menu (ESC key?) or persistent nav?
   - Stats/Account pages: Full navigation

3. **Layout components structure:**
   ```
   - <RootLayout> (shared wrapper)
     - <PublicLayout> (for hero, login)
       - Header with nav
       - Footer
     - <GameLayout> (for game)
       - Fullscreen game
       - In-game overlay UI
     - <DashboardLayout> (for stats, account)
       - Header with nav
       - Sidebar?
   ```

---

### 4. Game State & Data Loading

**Questions:**

1. **When should we fetch the map from backend?**
   - Option A: On app load (current behavior, map ready when needed)
   - Option B: Only when entering game page (lazy load)
   - Option C: Preload on login success

2. **Should game progress be saved automatically?**
   - Save completed quests?
   - Save player position?
   - Save to backend or localStorage?

3. **What happens when user refreshes while on game page?**
   - Reload game from saved state?
   - Start fresh?

---

### 5. Stats Page Content

**Questions:**

1. **What statistics should be displayed?**
   - Quests completed
   - Code challenges solved
   - Time played
   - NPCs met
   - Knowledge points earned (mentioned in mockData)
   - Other metrics?

2. **Should stats be real-time or historical?**
   - Show current session stats
   - Show all-time stats
   - Both?

---

### 6. Account Page Content

**Questions:**

1. **What account information to show/edit?**
   - Profile info (name, email)
   - Avatar/character customization?
   - Password change
   - Preferences (sound, controls, etc.)
   - Account deletion?

2. **Should we show game-related account info here?**
   - Player level
   - Current quest progress
   - Or keep it separate in stats?

---

## Proposed Implementation Steps

### Phase 1: Basic Routing Setup
1. Install React Router (already done)
2. Create route structure in `main.tsx` or new `App.tsx`
3. Create placeholder page components:
   - `HeroPage.tsx`
   - `LoginPage.tsx`
   - `GamePage.tsx`
   - `StatsPage.tsx`
   - `AccountPage.tsx`

### Phase 2: Move Game to Route
1. Remove canvas from `index.html`
2. Create `GamePage` component with:
   - Canvas creation on mount
   - Game initialization logic
   - Cleanup on unmount
3. Move background fetching logic to GamePage
4. Move NPC initialization to GamePage

### Phase 3: Authentication Integration
1. Add protected route wrapper
2. Implement redirect logic for unauthenticated users
3. Store auth state (context or Jotai)
4. Add logout functionality

### Phase 4: Build Pages
1. Design & implement Hero page
2. Integrate login/register form (Better Auth already added)
3. Create Stats page with mock data
4. Create Account settings page

### Phase 5: Polish & Navigation
1. Add navigation component
2. Implement layout wrappers
3. Add transitions between routes
4. Handle game state preservation (if needed)

---

## Technical Considerations

### Canvas Lifecycle Management

```typescript
// Proposed GamePage structure
export function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.id = 'game';
    canvas.setAttribute('tabindex', '0');
    document.body.appendChild(canvas);
    canvasRef.current = canvas;

    // Initialize game
    gameInstanceRef.current = initGame();

    // Cleanup on unmount
    return () => {
      // Destroy game instance
      gameInstanceRef.current?.destroy?.();
      // Remove canvas
      canvas.remove();
    };
  }, []);

  return (
    <>
      <TextBox />
      <CodeEditor />
      {/* Other game UI overlays */}
    </>
  );
}
```

### Protected Route Wrapper

```typescript
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
```

---

## Questions Summary (Please Answer)

**High Priority:**
1. Should game state be preserved when navigating away, or restart fresh?
2. Which routes should require authentication?
3. After login, redirect to game or hero page?
4. Should game be fullscreen or have persistent navigation?

**Medium Priority:**
5. When to fetch map data - on app load or game page load?
6. What statistics should the stats page display?
7. Should there be an in-game menu for navigation (ESC key)?

**Lower Priority:**
8. Should we auto-save game progress?
9. What goes in the account settings page?
10. Should logged-in users see a different hero page?

---

## Recommended Approach (My Suggestion)

Based on common game UX patterns, here's what I'd recommend:

1. **Game State:** Fresh restart each time (simpler, Option B)
2. **Auth:** Protect `/game`, `/stats`, `/account` routes
3. **Post-Login:** Redirect to `/game` directly
4. **Game Layout:** Fullscreen game, ESC key opens in-game menu overlay
5. **Map Loading:** Lazy load when entering game page
6. **Stats:** Show quests completed, challenges solved, knowledge points
7. **Account:** Basic profile info + game preferences
8. **Hero Page:** Public landing, logged-in users see "Continue Playing" button

**Does this approach work for you, or would you like to adjust any of these decisions?**
