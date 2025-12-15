import { useState, useEffect, useCallback } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import {
  activeCinematicAtom,
  cinematicFrameIndexAtom,
  cinematicQueueAtom,
  type DialogueFrame,
} from '@/store';
import { markCinematicWatched, fetchCinematicById } from '@/lib/api';

// Portrait paths for each speaker and emotion
const PORTRAIT_PATHS: Record<string, Record<string, string>> = {
  princess: {
    happy: '/animations/slides/princessSlides/princess_happy.png',
    hello: '/animations/slides/princessSlides/princess_hello.png',
    help: '/animations/slides/princessSlides/princess_help.png',
    thankful: '/animations/slides/princessSlides/princess_thenkfull.png',
  },
};

export default function CinematicPlayer() {
  const [activeCinematic, setActiveCinematic] = useAtom(activeCinematicAtom);
  const [frameIndex, setFrameIndex] = useAtom(cinematicFrameIndexAtom);
  const [cinematicQueue, setCinematicQueue] = useAtom(cinematicQueueAtom);
  
  // Animation states
  const [isPortraitVisible, setIsPortraitVisible] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const currentFrame = activeCinematic?.script[frameIndex] ?? null;

  // Get portrait path for current frame
  const getPortraitPath = (frame: DialogueFrame | null): string => {
    if (!frame) return '';
    const speakerPortraits = PORTRAIT_PATHS[frame.speaker];
    if (!speakerPortraits) {
      // Fallback to princess hello if speaker not found
      return PORTRAIT_PATHS.princess.hello;
    }
    return speakerPortraits[frame.emotion] ?? speakerPortraits.hello ?? PORTRAIT_PATHS.princess.hello;
  };

  // Typewriter effect
  useEffect(() => {
    if (!currentFrame) {
      setDisplayedText('');
      return;
    }

    const text = currentFrame.text;
    setDisplayedText('');
    setIsTyping(true);

    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex < text.length) {
        setDisplayedText(text.slice(0, charIndex + 1));
        charIndex++;
      } else {
        setIsTyping(false);
        clearInterval(typingInterval);
      }
    }, 30);

    return () => clearInterval(typingInterval);
  }, [currentFrame]);

  // Portrait slide-in animation
  useEffect(() => {
    if (currentFrame) {
      setIsPortraitVisible(true);
    }
  }, [currentFrame]);

  const handleAdvance = useCallback(() => {
    if (!activeCinematic) return;

    // If still typing, complete the text instantly
    if (isTyping && currentFrame) {
      setDisplayedText(currentFrame.text);
      setIsTyping(false);
      return;
    }

    // Check if we're at the last frame
    if (frameIndex >= activeCinematic.script.length - 1) {
      // End of cinematic - close it
      handleClose();
    } else {
      // Advance to next frame
      setFrameIndex(frameIndex + 1);
    }
  }, [activeCinematic, frameIndex, isTyping, currentFrame, setFrameIndex]);

  const handleClose = useCallback(async () => {
    if (!activeCinematic) return;

    setIsExiting(true);
    setIsPortraitVisible(false);

    // Wait for exit animation
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Mark as watched
    try {
      await markCinematicWatched(activeCinematic.id);
    } catch (error) {
      console.error('Failed to mark cinematic as watched:', error);
    }

    // Reset state
    setActiveCinematic(null);
    setFrameIndex(0);
    setIsExiting(false);

    // Check for next cinematic in queue
    if (cinematicQueue.length > 0) {
      const [nextPending, ...rest] = cinematicQueue;
      setCinematicQueue(rest);
      
      // Load the next cinematic
      try {
        const cinematic = await fetchCinematicById(nextPending.id);
        setActiveCinematic(cinematic);
      } catch (error) {
        console.error('Failed to load next cinematic:', error);
      }
    }
  }, [activeCinematic, cinematicQueue, setActiveCinematic, setFrameIndex, setCinematicQueue]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeCinematic) return;
      
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCinematic, handleAdvance, handleClose]);

  if (!activeCinematic || !currentFrame) return null;

  const portraitPath = getPortraitPath(currentFrame);
  const isLeftPosition = currentFrame.position === 'left';
  const shouldFlip = currentFrame.flip || false;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-end pointer-events-auto
        transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
      onClick={handleAdvance}
      style={{
        background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.3) 100%)',
      }}
    >
      {/* Portrait */}
      <div
        className={`absolute transition-all duration-500 ease-out
          ${isLeftPosition ? 'left-8' : 'right-8'}
          ${isPortraitVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}
        style={{
          bottom: '200px',
          transform: shouldFlip ? 'scaleX(-1)' : undefined,
        }}
      >
        <img
          src={portraitPath}
          alt={currentFrame.speaker}
          className="w-64 h-auto drop-shadow-2xl"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Dialogue Box */}
      <div
        className={`w-full max-w-4xl mx-auto mb-8 px-8 transition-all duration-300
          ${isExiting ? 'translate-y-10 opacity-0' : 'translate-y-0 opacity-100'}`}
      >
        {/* Speaker Name */}
        <div className="flex items-center mb-2">
          <div className="px-4 py-1 bg-amber-600 text-white font-bold rounded-t-lg capitalize text-lg">
            {currentFrame.speaker}
          </div>
        </div>

        {/* Dialogue Content */}
        <div
          className="bg-gray-900/95 border-4 border-amber-600 rounded-lg p-6 min-h-[120px]"
          style={{ fontFamily: '"Gameboy", monospace' }}
        >
          <p className="text-white text-xl leading-relaxed">
            {displayedText}
            {isTyping && (
              <span className="animate-pulse text-amber-400">▊</span>
            )}
          </p>
        </div>

        {/* Continue Prompt */}
        <div className="flex justify-end mt-2">
          <span className="text-amber-400 text-sm animate-bounce">
            {isTyping ? 'Click to skip' : `Click to continue (${frameIndex + 1}/${activeCinematic.script.length})`}
          </span>
        </div>
      </div>

      {/* Skip Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        className="absolute top-4 right-4 px-4 py-2 bg-gray-800/80 hover:bg-gray-700 
          text-white rounded-lg border border-gray-600 transition-colors"
      >
        Skip (ESC)
      </button>
    </div>
  );
}
