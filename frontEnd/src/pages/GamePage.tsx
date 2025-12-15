import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';
import { initGame } from '@/game/main';
import { 
  store, 
  npcsAtom, 
  backgroundImageUrlAtom, 
  isBackgroundLoadedAtom, 
  isTextBoxVisibleAtom, 
  isCodeEditorVisibleAtom, 
  userStatsAtom, 
  gameLoadingAtom,
  currentLevelAtom,
  allLevelsAtom,
  levelProgressAtom,
  showLevelCompleteModalAtom,
  completedLevelInfoAtom,
  type Level,
} from '@/store';
import { TextBox } from '@/components/GameElements/TextBox';
import { CodeEditor } from '@/components/GameElements/CodeEditor';
import { fetchGameInit, fetchLevelById, type GameInitResponse } from '@/lib/api';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

export default function GamePage() {
  const gameInitializedRef = useRef(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const navigate = useNavigate();
  const isTextBoxVisible = useAtomValue(isTextBoxVisibleAtom);
  const isCodeEditorVisible = useAtomValue(isCodeEditorVisibleAtom);
  const currentLevel = useAtomValue(currentLevelAtom);
  const allLevels = useAtomValue(allLevelsAtom);
  const showLevelCompleteModal = useAtomValue(showLevelCompleteModalAtom);
  const completedLevelInfo = useAtomValue(completedLevelInfoAtom);

  // Fetch game init data (NPCs, quests, user stats, level)
  const { data: gameData, isSuccess: gameDataLoaded, isError: gameDataError, refetch: refetchGameData } = useQuery({
    queryKey: ["gameInit"],
    queryFn: fetchGameInit,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });

  // Fetch the background image based on current level's mapId
  const mapId = gameData?.currentLevel?.mapId ?? 'basicMap';
  const { data: backgroundBlob, isSuccess: backgroundLoaded } = useQuery({
    queryKey: ["background", mapId],
    queryFn: async () => {
      // Use the /api/map/:mapName endpoint which serves the actual map images
      const response = await fetch(`${BACKEND_URL}/api/map/${encodeURIComponent(mapId)}`);
      if (!response.ok) {
        // Fallback to basicMap if the level map doesn't exist
        const fallbackResponse = await fetch(`${BACKEND_URL}/api/map/basicMap`);
        if (!fallbackResponse.ok) {
          throw new Error("Failed to fetch background");
        }
        return fallbackResponse.blob();
      }
      return response.blob();
    },
    staleTime: Infinity,
    enabled: !!mapId,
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
        mapId: '',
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
  }, [gameDataLoaded, gameData, gameDataError]);

  // Load background image
  useEffect(() => {
    if (backgroundLoaded && backgroundBlob) {
      const imageUrl = URL.createObjectURL(backgroundBlob);
      store.set(backgroundImageUrlAtom, imageUrl);
      store.set(isBackgroundLoadedAtom, true);
      console.log("Background image loaded:", imageUrl);
    }
  }, [backgroundLoaded, backgroundBlob]);

  useEffect(() => {
    if (!gameInitializedRef.current) {
      // Create canvas element
      const canvas = document.createElement('canvas');
      canvas.id = 'game';
      canvas.setAttribute('tabindex', '0');
      document.body.appendChild(canvas);

      // Initialize game
      initGame();
      gameInitializedRef.current = true;

      // Focus canvas multiple times to ensure it works
      const focusCanvas = () => {
        const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
        if (gameCanvas) {
          gameCanvas.focus();
          console.log('Canvas focused');
        }
      };

      // Try focusing at different intervals
      setTimeout(focusCanvas, 100);
      setTimeout(focusCanvas, 300);
      setTimeout(focusCanvas, 500);

      // Cleanup
      return () => {
        const canvasElement = document.getElementById('game');
        if (canvasElement) {
          canvasElement.remove();
        }
        gameInitializedRef.current = false;
      };
    }
  }, []);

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
    if (!showMenu && !showLevelSelect && !showLevelCompleteModal && !isTextBoxVisible && !isCodeEditorVisible) {
      // All UI is closed, focus the canvas
      setTimeout(() => {
        const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
        if (gameCanvas) {
          gameCanvas.focus();
          console.log('Canvas refocused - UI closed');
        }
      }, 150);
    }
  }, [showMenu, showLevelSelect, showLevelCompleteModal, isTextBoxVisible, isCodeEditorVisible]);

  // Click handler to refocus canvas
  useEffect(() => {
    const handleClick = () => {
      if (!showMenu && !showLevelSelect && !showLevelCompleteModal && !isTextBoxVisible && !isCodeEditorVisible) {
        const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
        if (gameCanvas) {
          gameCanvas.focus();
          console.log('Canvas focused on click');
        }
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [showMenu, showLevelSelect, showLevelCompleteModal, isTextBoxVisible, isCodeEditorVisible]);

  // Focus canvas when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && !showMenu && !showLevelSelect && !showLevelCompleteModal && !isTextBoxVisible && !isCodeEditorVisible) {
        setTimeout(() => {
          const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
          if (gameCanvas) {
            gameCanvas.focus();
            console.log('Canvas focused on visibility change');
          }
        }, 100);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [showMenu, showLevelSelect, showLevelCompleteModal, isTextBoxVisible, isCodeEditorVisible]);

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
      const levelData = await fetchLevelById(levelId);
      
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
      
      // Close dialog and refetch to get updated background
      setShowLevelSelect(false);
      refetchGameData();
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
      case 'completed': return '✅';
      case 'in_progress': return '🎮';
      case 'unlocked': return '🔓';
      case 'locked': return '🔒';
      default: return '❓';
    }
  };

  return (
    <>
      {/* Level indicator */}
      {currentLevel && (
        <div 
          className="fixed top-4 left-4 z-40 bg-gray-900/80 px-4 py-2 rounded-lg border border-gray-700 cursor-pointer hover:bg-gray-800/80 transition-colors"
          onClick={() => setShowLevelSelect(true)}
        >
          <div className="text-white font-medium">
            Level {currentLevel.order}: {currentLevel.name}
          </div>
          <div className="text-gray-400 text-sm">
            {currentLevel.questsCompleted}/{currentLevel.totalQuests} quests
          </div>
        </div>
      )}

      {/* Game UI Components */}
      <TextBox />
      <CodeEditor />

      {/* Level Select Dialog */}
      <Dialog open={showLevelSelect} onOpenChange={setShowLevelSelect}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">Select Level</DialogTitle>
            <DialogDescription className="text-gray-400">
              Choose a level to play
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-4 max-h-80 overflow-y-auto">
            {allLevels.map((level) => (
              <Button
                key={level.id}
                onClick={() => level.status !== 'locked' && handleLevelSelect(level.id)}
                disabled={level.status === 'locked'}
                className={`w-full justify-start ${
                  level.status === 'locked' 
                    ? 'bg-gray-700 opacity-50 cursor-not-allowed' 
                    : level.id === currentLevel?.id 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-gray-700 hover:bg-gray-600'
                }`}
                variant="outline"
              >
                <span className="mr-2">{getLevelStatusIcon(level.status)}</span>
                <span className="flex-1 text-left">
                  Level {level.order}: {level.name}
                </span>
                <span className="text-gray-400 text-sm">
                  {level.questsCompleted}/{level.totalQuests}
                </span>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Level Complete Modal */}
      <Dialog open={showLevelCompleteModal} onOpenChange={(open) => !open && handleStayOnLevel()}>
        <DialogContent className="bg-gradient-to-b from-gray-800 to-gray-900 border-2 border-yellow-500/50 text-white max-w-md">
          <DialogHeader className="text-center">
            <div className="text-6xl mb-4 animate-bounce">🎉</div>
            <DialogTitle className="text-3xl text-yellow-400 font-bold">
              Level Complete!
            </DialogTitle>
            <DialogDescription className="text-gray-300 text-lg mt-2">
              You've completed <span className="text-white font-semibold">{completedLevelInfo?.levelName}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="py-6 text-center space-y-4">
            {completedLevelInfo?.xpBonus && completedLevelInfo.xpBonus > 0 && (
              <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4">
                <div className="text-yellow-400 text-2xl font-bold">
                  +{completedLevelInfo.xpBonus} XP
                </div>
                <div className="text-yellow-300/80 text-sm">Level Completion Bonus</div>
              </div>
            )}

            {completedLevelInfo?.nextLevelId ? (
              <div className="text-gray-300">
                Ready for the next challenge?
              </div>
            ) : (
              <div className="text-green-400 font-semibold">
                🏆 Congratulations! You've completed all levels!
              </div>
            )}
          </div>

          <DialogFooter className="flex flex-col gap-2 sm:flex-col">
            {completedLevelInfo?.nextLevelId && (
              <Button
                onClick={handleProceedToNextLevel}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold text-lg py-6"
              >
                🚀 Continue to Next Level
              </Button>
            )}
            <Button
              onClick={handleStayOnLevel}
              variant="outline"
              className="w-full bg-gray-700/50 hover:bg-gray-600/50 border-gray-600"
            >
              Stay on this Level
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Game Menu Dialog */}
      <Dialog open={showMenu} onOpenChange={setShowMenu}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl">Game Menu</DialogTitle>
            <DialogDescription className="text-gray-400">
              Take a break or manage your game
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            <Button
              onClick={() => setShowMenu(false)}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              Resume Game
            </Button>

            <Button
              onClick={() => {
                setShowMenu(false);
                setShowLevelSelect(true);
              }}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              Select Level
            </Button>

            <Button
              onClick={() => {
                setShowMenu(false);
                navigate('/stats');
              }}
              className="w-full bg-gray-700 hover:bg-gray-600"
              variant="outline"
            >
              View Stats
            </Button>

            <Button
              onClick={() => {
                setShowMenu(false);
                navigate('/account');
              }}
              className="w-full bg-gray-700 hover:bg-gray-600"
              variant="outline"
            >
              Account Settings
            </Button>

            <Button
              onClick={() => {
                setShowMenu(false);
                navigate('/');
              }}
              className="w-full bg-gray-700 hover:bg-gray-600"
              variant="outline"
            >
              Main Menu
            </Button>
          </div>

          <DialogFooter>
            <Button
              onClick={handleLogout}
              className="w-full bg-red-600 hover:bg-red-700"
              variant="destructive"
            >
              Logout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
