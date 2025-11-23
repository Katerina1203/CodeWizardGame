import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';
import { initGame } from '@/game/main';
import { store, npcsAtom, backgroundImageUrlAtom, isBackgroundLoadedAtom, isTextBoxVisibleAtom, isCodeEditorVisibleAtom } from '@/store';
import { mockData } from '@/constants/mockData';
import { TextBox } from '@/components/GameElements/TextBox';
import { CodeEditor } from '@/components/GameElements/CodeEditor';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

export default function GamePage() {
  const gameInitializedRef = useRef(false);
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();
  const isTextBoxVisible = useAtomValue(isTextBoxVisibleAtom);
  const isCodeEditorVisible = useAtomValue(isCodeEditorVisibleAtom);

  // Fetch the background image from backend
  const { data: backgroundBlob, isSuccess } = useQuery({
    queryKey: ["background"],
    queryFn: async () => {
      const response = await fetch(`${BACKEND_URL}/api/takeBackground`);
      if (!response.ok) {
        throw new Error("Failed to fetch background");
      }
      return response.blob();
    },
    staleTime: Infinity,
  });

  // Initialize NPCs data in store
  useEffect(() => {
    store.set(npcsAtom, mockData.npcs);
  }, []);

  // Load background image
  useEffect(() => {
    if (isSuccess && backgroundBlob) {
      const imageUrl = URL.createObjectURL(backgroundBlob);
      store.set(backgroundImageUrlAtom, imageUrl);
      store.set(isBackgroundLoadedAtom, true);
      console.log("Background image loaded:", imageUrl);
    }
  }, [isSuccess, backgroundBlob]);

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
    if (!showMenu && !isTextBoxVisible && !isCodeEditorVisible) {
      // All UI is closed, focus the canvas
      setTimeout(() => {
        const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
        if (gameCanvas) {
          gameCanvas.focus();
          console.log('Canvas refocused - UI closed');
        }
      }, 150);
    }
  }, [showMenu, isTextBoxVisible, isCodeEditorVisible]);

  // Click handler to refocus canvas
  useEffect(() => {
    const handleClick = () => {
      if (!showMenu && !isTextBoxVisible && !isCodeEditorVisible) {
        const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
        if (gameCanvas) {
          gameCanvas.focus();
          console.log('Canvas focused on click');
        }
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [showMenu, isTextBoxVisible, isCodeEditorVisible]);

  // Focus canvas when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && !showMenu && !isTextBoxVisible && !isCodeEditorVisible) {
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
  }, [showMenu, isTextBoxVisible, isCodeEditorVisible]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <>
      {/* Game UI Components */}
      <TextBox />
      <CodeEditor />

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
