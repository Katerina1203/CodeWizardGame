import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue, useSetAtom } from 'jotai';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';
import {
  Gamepad2,
  Sparkles,
  Sword,
  Shield,
  Crown,
  Trophy,
  Map,
  User,
  Home,
  LogOut,
  Play,
  Lock,
  Unlock,
  Check,
  ChevronRight,
  BarChart3,
} from 'lucide-react';
import { initGame, type GameCleanup } from '@/game/main';
import {
  store,
  npcsAtom,
  isTextBoxVisibleAtom,
  isCodeEditorVisibleAtom,
  userStatsAtom,
  gameLoadingAtom,
  currentLevelAtom,
  allLevelsAtom,
  levelProgressAtom,
  showLevelCompleteModalAtom,
  completedLevelInfoAtom,
  activeCinematicAtom,
  cinematicQueueAtom,
  isCinematicPlayingAtom,
  isAdminAtom,
  type Level,
} from '@/store';
import { TextBox } from '@/components/GameElements/TextBox';
import { CodeEditor } from '@/components/GameElements/CodeEditor';
import CinematicPlayer from '@/components/GameElements/CinematicPlayer';
import { fetchGameInit, fetchLevelById, enterLevel, fetchPendingCinematics, fetchCinematicById } from '@/lib/api';

export default function GamePage() {
  const gameCleanupRef = useRef<GameCleanup | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const navigate = useNavigate();
  const isTextBoxVisible = useAtomValue(isTextBoxVisibleAtom);
  const isCodeEditorVisible = useAtomValue(isCodeEditorVisibleAtom);
  const currentLevel = useAtomValue(currentLevelAtom);
  const allLevels = useAtomValue(allLevelsAtom);
  const showLevelCompleteModal = useAtomValue(showLevelCompleteModalAtom);
  const completedLevelInfo = useAtomValue(completedLevelInfoAtom);
  const isCinematicPlaying = useAtomValue(isCinematicPlayingAtom);
  const setActiveCinematic = useSetAtom(activeCinematicAtom);
  const setCinematicQueue = useSetAtom(cinematicQueueAtom);
  const [cinematicsChecked, setCinematicsChecked] = useState(false);
  const isAdmin = useAtomValue(isAdminAtom);

  // Set up game mode (fixed dimensions, scaling)
  useEffect(() => {
    // Add game-mode class to body
    document.body.classList.add('game-mode');

    // Set up ResizeObserver for scaling
    const root = document.getElementById('root');
    if (root?.parentElement) {
      resizeObserverRef.current = new ResizeObserver(() => {
        document.documentElement.style.setProperty(
          '--scale',
          Math.min(
            (root.parentElement?.offsetWidth ?? 0) / root.offsetWidth,
            (root.parentElement?.offsetHeight ?? 0) / root.offsetHeight,
          ).toString()
        );
      });
      resizeObserverRef.current.observe(root.parentElement);

      // Trigger initial scale calculation
      document.documentElement.style.setProperty(
        '--scale',
        Math.min(
          (root.parentElement.offsetWidth) / root.offsetWidth,
          (root.parentElement.offsetHeight) / root.offsetHeight,
        ).toString()
      );
    }

    // Cleanup
    return () => {
      document.body.classList.remove('game-mode');
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
    };
  }, []);

  // Fetch game init data (NPCs, quests, user stats, level)
  const { data: gameData, isSuccess: gameDataLoaded, isError: gameDataError, refetch: refetchGameData } = useQuery({
    queryKey: ["gameInit"],
    queryFn: fetchGameInit,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });

  // Initialize game data from API
  useEffect(() => {
    if (gameDataLoaded && gameData) {
      console.log("Loading game data from API:", gameData);
      
      // Set NPCs
      store.set(npcsAtom, gameData.npcs);
      
      // Set current level
      const level: Level = {
        id: gameData.currentLevel.id,
        name: gameData.currentLevel.name,
        mapId: gameData.currentLevel.mapId,
        order: gameData.currentLevel.order,
        description: gameData.currentLevel.description,
        status: gameData.currentLevel.status as Level['status'],
        questsCompleted: gameData.currentLevel.questsCompleted,
        totalQuests: gameData.currentLevel.totalQuests,
      };
      store.set(currentLevelAtom, level);
      
      // Set all levels
      const levels: Level[] = gameData.levelProgress.levels.map((l) => ({
        id: l.id,
        name: l.name,
        mapId: `lvl${l.order}`, // Map order to mapId (lvl1, lvl2, etc.)
        order: l.order,
        status: l.status as Level['status'],
        questsCompleted: l.questsCompleted,
        totalQuests: l.totalQuests,
      }));
      store.set(allLevelsAtom, levels);
      
      // Set level progress
      store.set(levelProgressAtom, {
        currentLevelOrder: gameData.levelProgress.currentLevelOrder,
        totalLevels: gameData.levelProgress.totalLevels,
        levels: levels,
      });
      
      // Set user stats
      store.set(userStatsAtom, {
        totalXp: gameData.userStats.totalXp,
        level: gameData.userStats.level,
        currentStreak: gameData.userStats.currentStreak,
        questsCompleted: 0,
        perfectSolutions: 0,
        longestStreak: 0,
      });
      
      store.set(gameLoadingAtom, false);
      
      // Check for pending cinematics (only once after initial load)
      if (!cinematicsChecked && gameData.isAuthenticated) {
        setCinematicsChecked(true);
        checkPendingCinematics();
      }
    } else if (gameDataError) {
      console.log("Game data failed to load, using fallback");
      
      // Set fallback level for development
      const fallbackLevel: Level = {
        id: 'level-1',
        name: 'The Beginning',
        mapId: 'basicMap',
        order: 1,
        description: 'Start your journey',
        status: 'unlocked',
        questsCompleted: 0,
        totalQuests: 0,
      };
      store.set(currentLevelAtom, fallbackLevel);
      store.set(allLevelsAtom, [fallbackLevel]);
      store.set(npcsAtom, []);
      store.set(gameLoadingAtom, false);
    }
  }, [gameDataLoaded, gameData, gameDataError, cinematicsChecked]);

  // Function to check and trigger pending cinematics
  const checkPendingCinematics = async () => {
    try {
      const { pending } = await fetchPendingCinematics();
      
      if (pending.length > 0) {
        // Check for first_login cinematic first
        const firstLoginCinematic = pending.find(c => c.triggerType === 'first_login');
        
        if (firstLoginCinematic) {
          // Load and show the intro cinematic
          const cinematic = await fetchCinematicById(firstLoginCinematic.id);
          setActiveCinematic(cinematic);
          
          // Queue the rest
          const remaining = pending.filter(c => c.id !== firstLoginCinematic.id);
          setCinematicQueue(remaining);
        } else if (pending.length > 0) {
          // No first_login, check for level_enter for current level
          const levelEnterCinematic = pending.find(
            c => c.triggerType === 'level_enter' && c.triggerLevelId === currentLevel?.id
          );
          
          if (levelEnterCinematic) {
            const cinematic = await fetchCinematicById(levelEnterCinematic.id);
            setActiveCinematic(cinematic);
          }
        }
      }
    } catch (error) {
      console.error('Failed to check pending cinematics:', error);
    }
  };

  // Initialize game AFTER data is loaded (or error occurred with fallback)
  useEffect(() => {
    // Wait until data loading is resolved (either success or error with fallback)
    if (!gameDataLoaded && !gameDataError) {
      return;
    }

    // Don't reinitialize if already running
    if (gameCleanupRef.current) {
      return;
    }

    // Create canvas element
    const canvas = document.createElement('canvas');
    canvas.id = 'game';
    canvas.setAttribute('tabindex', '0');
    document.body.appendChild(canvas);
    canvasRef.current = canvas;

    // Initialize game and store cleanup function
    gameCleanupRef.current = initGame(canvas);

    // Focus canvas multiple times to ensure it works
    const focusCanvas = () => {
      if (canvasRef.current) {
        canvasRef.current.focus();
        console.log('Canvas focused');
      }
    };

    // Try focusing at different intervals
    setTimeout(focusCanvas, 100);
    setTimeout(focusCanvas, 300);
    setTimeout(focusCanvas, 500);

    // Cleanup
    return () => {
      if (gameCleanupRef.current) {
        gameCleanupRef.current();
        gameCleanupRef.current = null;
      }

      if (canvasRef.current) {
        canvasRef.current.remove();
        canvasRef.current = null;
      }
    };
  }, [gameDataLoaded, gameDataError]);

  // Separate effect for ESC key handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setShowMenu(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // Effect to handle canvas focus when UI elements close
  useEffect(() => {
    if (!showMenu && !showLevelSelect && !showLevelCompleteModal && !isTextBoxVisible && !isCodeEditorVisible && !isCinematicPlaying) {
      // All UI is closed, focus the canvas
      setTimeout(() => {
        if (canvasRef.current) {
          canvasRef.current.focus();
          console.log('Canvas refocused - UI closed');
        }
      }, 150);
    }
  }, [showMenu, showLevelSelect, showLevelCompleteModal, isTextBoxVisible, isCodeEditorVisible, isCinematicPlaying]);

  // Click handler to refocus canvas
  useEffect(() => {
    const handleClick = () => {
      if (!showMenu && !showLevelSelect && !showLevelCompleteModal && !isTextBoxVisible && !isCodeEditorVisible && !isCinematicPlaying) {
        if (canvasRef.current) {
          canvasRef.current.focus();
          console.log('Canvas focused on click');
        }
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [showMenu, showLevelSelect, showLevelCompleteModal, isTextBoxVisible, isCodeEditorVisible, isCinematicPlaying]);

  // Focus canvas when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && !showMenu && !showLevelSelect && !showLevelCompleteModal && !isTextBoxVisible && !isCodeEditorVisible && !isCinematicPlaying) {
        setTimeout(() => {
          if (canvasRef.current) {
            canvasRef.current.focus();
            console.log('Canvas focused on visibility change');
          }
        }, 100);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [showMenu, showLevelSelect, showLevelCompleteModal, isTextBoxVisible, isCodeEditorVisible, isCinematicPlaying]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleLevelSelect = async (levelId: string) => {
    try {
      // Use enterLevel to persist the selection across sessions
      const levelData = await enterLevel(levelId);

      // Update NPCs for new level
      store.set(npcsAtom, levelData.npcs);

      // Update current level
      const level: Level = {
        id: levelData.level.id,
        name: levelData.level.name,
        mapId: levelData.level.mapId,
        order: levelData.level.order,
        description: levelData.level.description,
        xpReward: levelData.level.xpReward,
        status: levelData.level.status as Level['status'],
        questsCompleted: levelData.level.questsCompleted,
        totalQuests: levelData.level.totalQuests,
      };
      store.set(currentLevelAtom, level);

      console.log('Level selected:', level.id, level.name);

      // Close dialog
      setShowLevelSelect(false);
    } catch (error) {
      console.error('Failed to load level:', error);
    }
  };

  const handleProceedToNextLevel = async () => {
    const nextLevelId = completedLevelInfo?.nextLevelId;
    
    // Close the modal
    store.set(showLevelCompleteModalAtom, false);
    store.set(completedLevelInfoAtom, null);
    
    if (nextLevelId) {
      try {
        const levelData = await fetchLevelById(nextLevelId);
        
        // Update NPCs for new level
        store.set(npcsAtom, levelData.npcs);
        
        // Update current level
        const level: Level = {
          id: levelData.level.id,
          name: levelData.level.name,
          mapId: levelData.level.mapId,
          order: levelData.level.order,
          description: levelData.level.description,
          xpReward: levelData.level.xpReward,
          status: levelData.level.status as Level['status'],
          questsCompleted: levelData.level.questsCompleted,
          totalQuests: levelData.level.totalQuests,
        };
        store.set(currentLevelAtom, level);
        
        // Update the all levels list with new unlock status
        const updatedLevels = allLevels.map(l => 
          l.id === nextLevelId 
            ? { ...l, status: 'unlocked' as const }
            : l.id === currentLevel?.id 
              ? { ...l, status: 'completed' as const }
              : l
        );
        store.set(allLevelsAtom, updatedLevels);
        
        // Refetch to update background
        refetchGameData();
      } catch (error) {
        console.error('Failed to load next level:', error);
      }
    }
  };

  const handleStayOnLevel = () => {
    store.set(showLevelCompleteModalAtom, false);
    store.set(completedLevelInfoAtom, null);
  };

  const getLevelStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <Check className="w-4 h-4 text-primary" />;
      case 'in_progress': return <Gamepad2 className="w-4 h-4 text-primary" />;
      case 'unlocked': return <Unlock className="w-4 h-4 text-primary/70" />;
      case 'locked': return <Lock className="w-4 h-4 text-muted-foreground" />;
      default: return <Sparkles className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <>
      {/* Level indicator HUD */}
      {currentLevel && (
        <div
          className="fixed top-4 left-4 z-40 pixel-border bg-card/90 backdrop-blur-sm px-4 py-3 cursor-pointer hover:bg-card transition-colors group"
          onClick={() => setShowLevelSelect(true)}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
              <Map className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-primary font-pixel text-sm flex items-center gap-2">
                LVL {currentLevel.order}
                <span className="text-foreground font-pixel text-xs">{currentLevel.name}</span>
              </div>
              <div className="text-muted-foreground text-xs flex items-center gap-1">
                <Sword className="w-3 h-3" />
                {currentLevel.questsCompleted}/{currentLevel.totalQuests} quests
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-primary/50 group-hover:text-primary transition-colors" />
          </div>
        </div>
      )}

      {/* Game UI Components */}
      <TextBox />
      <CodeEditor />
      <CinematicPlayer />

      {/* Level Select Dialog */}
      <Dialog open={showLevelSelect} onOpenChange={setShowLevelSelect}>
        <DialogContent className="bg-card border-2 border-primary text-foreground max-w-md p-0 overflow-hidden">
          {/* Inner border effect */}
          <div className="absolute inset-2 border border-primary/30 pointer-events-none z-10" />

          <DialogHeader className="p-6 pb-4 text-center relative z-20">
            <div className="flex justify-center mb-3">
              <div className="w-12 h-12 bg-primary/20 pixel-corners flex items-center justify-center">
                <Map className="w-6 h-6 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-2xl font-pixel text-primary">SELECT LEVEL</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Choose your battlefield
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 px-6 pb-6 max-h-80 overflow-y-auto relative z-20">
            {allLevels.map((level) => {
              const isCurrent = level.id === currentLevel?.id;
              const isLocked = level.status === 'locked';

              return (
                <button
                  key={level.id}
                  onClick={() => !isLocked && !isCurrent && handleLevelSelect(level.id)}
                  disabled={isLocked}
                  className={`w-full flex items-center gap-3 p-3 transition-all
                    !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none
                    ${isLocked
                      ? 'bg-background/30 opacity-50 cursor-not-allowed'
                      : isCurrent
                        ? 'pixel-border bg-primary/20 cursor-default'
                        : 'pixel-border bg-background/50 hover:bg-background/80 hover:border-primary'
                    }`}
                >
                  <span className="w-8 h-8 bg-primary/20 pixel-corners flex items-center justify-center shrink-0">
                    {getLevelStatusIcon(level.status)}
                  </span>
                  <span className="flex-1 text-left">
                    <span className="font-pixel text-xs text-primary">LVL {level.order}</span>
                    <span className="block text-sm text-foreground">{level.name}</span>
                  </span>
                  {isCurrent ? (
                    <span className="text-primary text-xs font-pixel px-2 py-1 bg-primary/20 pixel-corners">
                      PLAYING
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-xs">
                      {level.questsCompleted}/{level.totalQuests}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom decorative icons */}
          <div className="flex justify-center gap-6 py-4 border-t border-primary/20 relative z-20">
            <Sword className="w-4 h-4 text-primary/40" />
            <Shield className="w-4 h-4 text-primary/40" />
            <Crown className="w-4 h-4 text-primary/40" />
          </div>
        </DialogContent>
      </Dialog>

      {/* Level Complete Modal */}
      <Dialog open={showLevelCompleteModal} onOpenChange={(open) => !open && handleStayOnLevel()}>
        <DialogContent className="bg-card border-2 border-primary text-foreground max-w-md p-0 overflow-hidden">
          {/* Inner border effect */}
          <div className="absolute inset-2 border border-primary/30 pointer-events-none z-10" />

          <DialogHeader className="p-6 pb-4 text-center relative z-20">
            <div className="flex justify-center mb-3">
              <div className="w-16 h-16 bg-primary/20 pixel-corners flex items-center justify-center animate-float">
                <Trophy className="w-8 h-8 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-3xl font-pixel text-primary pixel-glow">
              LEVEL COMPLETE!
            </DialogTitle>
            <DialogDescription className="text-muted-foreground mt-2">
              You've conquered <span className="text-primary font-pixel">{completedLevelInfo?.levelName}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 pb-6 text-center space-y-4 relative z-20">
            {completedLevelInfo?.xpBonus && completedLevelInfo.xpBonus > 0 && (
              <div className="pixel-border bg-primary/10 p-4">
                <div className="text-primary text-3xl font-pixel">
                  +{completedLevelInfo.xpBonus} XP
                </div>
                <div className="text-muted-foreground text-xs">Level Completion Bonus</div>
              </div>
            )}

            {completedLevelInfo?.nextLevelId ? (
              <div className="text-muted-foreground text-sm">
                Ready for the next challenge?
              </div>
            ) : (
              <div className="text-primary font-pixel flex items-center justify-center gap-2">
                <Crown className="w-5 h-5" />
                All levels completed!
              </div>
            )}
          </div>

          <div className="px-6 pb-6 space-y-3 relative z-20">
            {completedLevelInfo?.nextLevelId && (
              <Button
                onClick={handleProceedToNextLevel}
                className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-pixel h-12 pixel-border"
              >
                <ChevronRight className="w-5 h-5 mr-2" />
                NEXT LEVEL
              </Button>
            )}
            <Button
              onClick={handleStayOnLevel}
              variant="outline"
              className="w-full pixel-border bg-transparent hover:bg-secondary border-primary text-foreground font-pixel h-10"
            >
              Stay Here
            </Button>
          </div>

          {/* Bottom decorative icons */}
          <div className="flex justify-center gap-6 py-4 border-t border-primary/20 relative z-20">
            <Sword className="w-4 h-4 text-primary/40" />
            <Shield className="w-4 h-4 text-primary/40" />
            <Crown className="w-4 h-4 text-primary/40" />
          </div>
        </DialogContent>
      </Dialog>

      {/* Game Menu Dialog */}
      <Dialog open={showMenu} onOpenChange={setShowMenu}>
        <DialogContent className="bg-card border-2 border-primary text-foreground max-w-sm p-0 overflow-hidden">
          {/* Inner border effect */}
          <div className="absolute inset-2 border border-primary/30 pointer-events-none z-10" />

          <DialogHeader className="p-6 pb-4 text-center relative z-20">
            <div className="flex justify-center mb-3">
              <div className="w-12 h-12 bg-primary/20 pixel-corners flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-2xl font-pixel text-primary">PAUSED</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Take a break, wizard
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 px-6 pb-4 relative z-20">
            <button
              onClick={() => setShowMenu(false)}
              className="w-full flex items-center gap-3 p-3 pixel-border bg-primary hover:bg-primary/80 text-primary-foreground transition-all
                !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
            >
              <Play className="w-5 h-5" />
              <span className="font-pixel text-sm">RESUME</span>
            </button>

            <button
              onClick={() => {
                setShowMenu(false);
                setShowLevelSelect(true);
              }}
              className="w-full flex items-center gap-3 p-3 pixel-border bg-background/50 hover:bg-background/80 text-foreground transition-all
                !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
            >
              <Map className="w-5 h-5 text-primary" />
              <span className="font-pixel text-sm">SELECT LEVEL</span>
            </button>

            <button
              onClick={() => {
                setShowMenu(false);
                navigate('/stats');
              }}
              className="w-full flex items-center gap-3 p-3 pixel-border bg-background/50 hover:bg-background/80 text-foreground transition-all
                !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
            >
              <BarChart3 className="w-5 h-5 text-primary" />
              <span className="font-pixel text-sm">STATS</span>
            </button>

            <button
              onClick={() => {
                setShowMenu(false);
                navigate('/account');
              }}
              className="w-full flex items-center gap-3 p-3 pixel-border bg-background/50 hover:bg-background/80 text-foreground transition-all
                !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
            >
              <User className="w-5 h-5 text-primary" />
              <span className="font-pixel text-sm">ACCOUNT</span>
            </button>

            <button
              onClick={() => {
                setShowMenu(false);
                navigate('/');
              }}
              className="w-full flex items-center gap-3 p-3 pixel-border bg-background/50 hover:bg-background/80 text-foreground transition-all
                !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
            >
              <Home className="w-5 h-5 text-primary" />
              <span className="font-pixel text-sm">MAIN MENU</span>
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  setShowMenu(false);
                  navigate('/admin');
                }}
                className="w-full flex items-center gap-3 p-3 pixel-border bg-background/50 hover:bg-background/80 text-foreground transition-all
                  !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
              >
                <Crown className="w-5 h-5 text-primary" />
                <span className="font-pixel text-sm">ADMIN</span>
              </button>
            )}
          </div>

          <div className="px-6 pb-6 relative z-20">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-3 p-3 pixel-border bg-destructive/20 hover:bg-destructive/30 text-destructive transition-all
                !outline-none !ring-0 focus:!ring-0 focus:!outline-none focus-visible:!ring-0 focus-visible:!outline-none"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-pixel text-sm">LOGOUT</span>
            </button>
          </div>

          {/* Bottom decorative icons */}
          <div className="flex justify-center gap-6 py-4 border-t border-primary/20 relative z-20">
            <Sword className="w-4 h-4 text-primary/40" />
            <Shield className="w-4 h-4 text-primary/40" />
            <Crown className="w-4 h-4 text-primary/40" />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
