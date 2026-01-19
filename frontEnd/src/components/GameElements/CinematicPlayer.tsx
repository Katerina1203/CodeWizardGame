import { useState, useEffect, useCallback, useRef } from 'react';
import { useAtom } from 'jotai';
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
  const [displayedCode, setDisplayedCode] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isCodeTyping, setIsCodeTyping] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [codeVisible, setCodeVisible] = useState(false);
  const [prevCodeExample, setPrevCodeExample] = useState<string | null>(null);
  
  // Refs for cleanup
  const textTypingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const codeTypingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentFrame = activeCinematic?.script[frameIndex] ?? null;

  // Get portrait path for current frame
  const getPortraitPath = (frame: DialogueFrame | null): string => {
    if (!frame) return '';
    const speakerPortraits = PORTRAIT_PATHS[frame.speaker];
    if (!speakerPortraits) {
      return PORTRAIT_PATHS.princess.hello;
    }
    return speakerPortraits[frame.emotion] ?? speakerPortraits.hello ?? PORTRAIT_PATHS.princess.hello;
  };

  // Typewriter effect for dialogue text
  useEffect(() => {
    if (textTypingRef.current) {
      clearInterval(textTypingRef.current);
      textTypingRef.current = null;
    }

    if (!currentFrame) {
      setDisplayedText('');
      return;
    }

    const text = currentFrame.text;
    setDisplayedText('');
    setIsTyping(true);

    let charIndex = 0;
    textTypingRef.current = setInterval(() => {
      if (charIndex < text.length) {
        setDisplayedText(text.slice(0, charIndex + 1));
        charIndex++;
      } else {
        setIsTyping(false);
        if (textTypingRef.current) {
          clearInterval(textTypingRef.current);
          textTypingRef.current = null;
        }
      }
    }, 30);

    return () => {
      if (textTypingRef.current) {
        clearInterval(textTypingRef.current);
        textTypingRef.current = null;
      }
    };
  }, [currentFrame]);

  // Typewriter effect for code with transitions
  useEffect(() => {
    if (codeTypingRef.current) {
      clearInterval(codeTypingRef.current);
      codeTypingRef.current = null;
    }

    if (!currentFrame?.codeExample) {
      // Fade out code if there was previous code
      if (prevCodeExample) {
        setCodeVisible(false);
        setTimeout(() => {
          setDisplayedCode('');
          setPrevCodeExample(null);
        }, 300);
      }
      return;
    }

    const code = currentFrame.codeExample;
    
    // Check if code changed
    if (code !== prevCodeExample) {
      // Fade out old code first
      if (prevCodeExample) {
        setCodeVisible(false);
        setTimeout(() => {
          // Now type in new code
          startCodeTyping(code);
        }, 300);
      } else {
        // No previous code, just start typing
        startCodeTyping(code);
      }
    }

    function startCodeTyping(codeToType: string) {
      setDisplayedCode('');
      setIsCodeTyping(true);
      setCodeVisible(true);
      setPrevCodeExample(codeToType);

      let charIndex = 0;
      codeTypingRef.current = setInterval(() => {
        if (charIndex < codeToType.length) {
          setDisplayedCode(codeToType.slice(0, charIndex + 1));
          charIndex++;
        } else {
          setIsCodeTyping(false);
          if (codeTypingRef.current) {
            clearInterval(codeTypingRef.current);
            codeTypingRef.current = null;
          }
        }
      }, 15); // Faster than dialogue text
    }

    return () => {
      if (codeTypingRef.current) {
        clearInterval(codeTypingRef.current);
        codeTypingRef.current = null;
      }
    };
  }, [currentFrame?.codeExample]);

  // Portrait slide-in animation
  useEffect(() => {
    if (currentFrame) {
      setIsPortraitVisible(true);
    }
  }, [currentFrame]);

  const handleAdvance = useCallback(() => {
    if (!activeCinematic) return;

    // If still typing text, complete it instantly
    if (isTyping && currentFrame) {
      if (textTypingRef.current) {
        clearInterval(textTypingRef.current);
        textTypingRef.current = null;
      }
      setDisplayedText(currentFrame.text);
      setIsTyping(false);
      return;
    }

    // If still typing code, complete it instantly
    if (isCodeTyping && currentFrame?.codeExample) {
      if (codeTypingRef.current) {
        clearInterval(codeTypingRef.current);
        codeTypingRef.current = null;
      }
      setDisplayedCode(currentFrame.codeExample);
      setIsCodeTyping(false);
      return;
    }

    // Check if we're at the last frame
    if (frameIndex >= activeCinematic.script.length - 1) {
      handleClose();
    } else {
      setFrameIndex(frameIndex + 1);
    }
  }, [activeCinematic, frameIndex, isTyping, isCodeTyping, currentFrame, setFrameIndex]);

  const handleClose = useCallback(async () => {
    if (!activeCinematic) return;

    setIsExiting(true);
    setIsPortraitVisible(false);
    setCodeVisible(false);

    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      await markCinematicWatched(activeCinematic.id);
    } catch (error) {
      console.error('Failed to mark cinematic as watched:', error);
    }

    setActiveCinematic(null);
    setFrameIndex(0);
    setIsExiting(false);
    setDisplayedCode('');
    setPrevCodeExample(null);

    if (cinematicQueue.length > 0) {
      const [nextPending, ...rest] = cinematicQueue;
      setCinematicQueue(rest);
      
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
  const shouldFlip = currentFrame.flip || false;
  const hasCodeExample = !!currentFrame.codeExample;
  const highlightLines = currentFrame.highlightLines || [];

  // Render code with line highlighting
  const renderCode = () => {
    if (!displayedCode) return null;

    const lines = displayedCode.split('\n');
    const hasHighlights = highlightLines.length > 0;

    return (
      <div className="relative">
        {lines.map((line, index) => {
          const lineNum = index + 1;
          const isHighlighted = highlightLines.includes(lineNum);
          const shouldDim = hasHighlights && !isHighlighted;

          return (
            <div
              key={index}
              className={`flex transition-all duration-300 ${
                isHighlighted
                  ? 'bg-cyan-500/20 border-l-4 border-cyan-400 -ml-4 pl-4'
                  : shouldDim
                  ? 'opacity-40'
                  : ''
              }`}
              style={{
                boxShadow: isHighlighted ? '0 0 20px rgba(34, 211, 238, 0.3)' : undefined,
              }}
            >
              {/* Line number */}
              <span className={`w-8 text-right mr-4 select-none ${
                isHighlighted ? 'text-cyan-400' : 'text-gray-600'
              }`}>
                {lineNum}
              </span>
              {/* Line content */}
              <span className={`flex-1 ${isHighlighted ? 'text-cyan-300' : 'text-cyan-300/80'}`}>
                {line || ' '}
              </span>
            </div>
          );
        })}
        {/* Blinking cursor at the end while typing */}
        {isCodeTyping && (
          <span className="inline-block w-2 h-5 bg-cyan-400 animate-pulse ml-1" />
        )}
      </div>
    );
  };

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-auto cursor-pointer
        transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
      onClick={handleAdvance}
    >
      {/* Dark overlay backdrop */}
      <div 
        className="absolute inset-0 bg-black/85"
        style={{
          backdropFilter: 'blur(8px)',
        }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none gap-4">
        {/* Code Editor Display (when code example is present) */}
        {hasCodeExample && (
          <div 
            className={`w-full max-w-3xl mx-8 transition-all duration-300
              ${codeVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
            style={{ marginRight: '350px' }}
          >
            <div className="bg-gray-900/95 border-2 border-cyan-500/60 rounded-lg overflow-hidden shadow-2xl"
              style={{
                boxShadow: '0 0 40px rgba(34, 211, 238, 0.15), 0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              }}
            >
              {/* Code editor header */}
              <div className="flex items-center gap-2 px-4 py-3 bg-gray-800/90 border-b border-gray-700">
                <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-lg shadow-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50" />
                <span className="ml-4 text-cyan-400 text-sm font-mono font-medium">
                  {currentFrame.codeLanguage || 'javascript'} — Example
                </span>
                {isCodeTyping && (
                  <span className="ml-auto text-cyan-400/60 text-xs animate-pulse">
                    typing...
                  </span>
                )}
              </div>
              {/* Code content with line numbers and highlighting */}
              <pre className="p-6 text-base font-mono overflow-x-auto leading-relaxed">
                {renderCode()}
              </pre>
            </div>
          </div>
        )}

        {/* Speech Bubble - Center of Screen */}
        <div
          className={`transition-all duration-300 pointer-events-none
            ${isExiting ? 'scale-90 opacity-0' : 'scale-100 opacity-100'}`}
          style={{
            marginLeft: hasCodeExample ? '-160px' : '-80px',
          }}
        >
          {/* Speech bubble container */}
          <div className="relative max-w-xl">
            {/* Speaker name badge */}
            <div 
              className="absolute -top-3 left-6 px-4 py-1 bg-gradient-to-r from-amber-500 to-orange-500 
                text-white font-bold rounded-full capitalize text-lg shadow-lg z-10"
            >
              {currentFrame.speaker}
            </div>

            {/* Main bubble */}
            <div
              className="relative bg-white/95 rounded-3xl p-8 pt-10 shadow-2xl
                border-4 border-amber-400"
              style={{ 
                fontFamily: '"Gameboy", monospace',
                minWidth: '400px',
                maxWidth: '500px',
              }}
            >
              {/* Bubble tail pointing right (towards character) */}
              <div 
                className="absolute -right-6 bottom-8 w-0 h-0"
                style={{
                  borderTop: '20px solid transparent',
                  borderBottom: '20px solid transparent',
                  borderLeft: '24px solid #fbbf24',
                }}
              />
              <div 
                className="absolute -right-4 bottom-8 w-0 h-0"
                style={{
                  borderTop: '16px solid transparent',
                  borderBottom: '16px solid transparent',
                  borderLeft: '20px solid rgba(255,255,255,0.95)',
                  marginTop: '4px',
                }}
              />

              {/* Dialogue text */}
              <p className="text-gray-800 text-xl leading-relaxed">
                {displayedText}
                {isTyping && (
                  <span className="animate-pulse text-amber-500">▊</span>
                )}
              </p>
            </div>

            {/* Continue prompt below bubble */}
            <div className="text-center mt-4">
              <span className="text-amber-400 text-sm bg-black/50 px-3 py-1 rounded-full">
                {isTyping || isCodeTyping ? '⏩ Click to skip' : `👆 Click to continue (${frameIndex + 1}/${activeCinematic.script.length})`}
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Portrait - Far Right, Large */}
      <div
        className={`absolute right-0 bottom-0 transition-all duration-500 ease-out
          ${isPortraitVisible ? 'translate-x-0 opacity-100' : 'translate-x-32 opacity-0'}`}
        style={{
          transform: `${shouldFlip ? 'scaleX(-1)' : ''} ${isPortraitVisible ? 'translateX(0)' : 'translateX(128px)'}`,
        }}
      >
        <img
          src={portraitPath}
          alt={currentFrame.speaker}
          className="h-[80vh] w-auto drop-shadow-[0_0_30px_rgba(251,191,36,0.3)]"
          style={{ 
            imageRendering: 'pixelated',
            maxHeight: '700px',
          }}
        />
      </div>

      {/* Skip Button - Top Right */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        className="absolute top-4 right-4 px-4 py-2 bg-gray-800/90 hover:bg-gray-700 
          text-white rounded-lg border border-gray-600 transition-colors z-10"
      >
        Skip (ESC)
      </button>

      {/* Frame counter - Bottom Left */}
      <div className="absolute bottom-4 left-4 text-gray-400 text-sm bg-black/50 px-3 py-1 rounded">
        {activeCinematic.name} • Frame {frameIndex + 1} of {activeCinematic.script.length}
      </div>
    </div>
  );
}
