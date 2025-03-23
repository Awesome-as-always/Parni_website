'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  PlayIcon, 
  PauseIcon, 
  ArrowsPointingOutIcon, 
  ArrowsPointingInIcon, 
  ChevronLeftIcon,
  ChevronRightIcon,
  BackwardIcon,
  ForwardIcon,
  ArrowUturnLeftIcon,
  ChevronDoubleRightIcon
} from '@heroicons/react/24/solid';
import { StoryConfig, DEFAULT_CONFIG } from '@/types/story-config';
import { useTheme } from 'next-themes';

// Dynamically import the ChatRenderer component with no SSR
// This is necessary because it uses browser APIs like IntersectionObserver
const ChatRenderer = dynamic(() => import('@/components/ChatRenderer'), { ssr: false });

interface DynamicChatRendererProps {
  segments: string[];
  initialSegmentsToShow?: number;
  backgroundImage?: string;
  config?: Partial<StoryConfig>;
}

const DynamicChatRenderer = ({ 
  segments, 
  initialSegmentsToShow = 1,
  backgroundImage,
  config: userConfig = {}
}: DynamicChatRendererProps) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  
  // Merge user config with defaults
  const config = { ...DEFAULT_CONFIG, ...userConfig };
  
  const [isPlaying, setIsPlaying] = useState(config.autoPlay);
  const [playbackSpeed, setPlaybackSpeed] = useState(config.defaultSpeed);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [isControlsMinimized, setIsControlsMinimized] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const lastScrollPosition = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Remove floating visibility since we have manual control
  const areControlsVisible = true;

  const togglePlay = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const toggleExpand = useCallback(() => {
    if (!isExpanded) {
      lastScrollPosition.current = window.scrollY;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      // Add a small delay to ensure smooth transition
      setTimeout(() => {
        window.scrollTo(0, lastScrollPosition.current);
      }, 50);
    }
    setIsExpanded(!isExpanded);
  }, [isExpanded]);

  const resetPlayback = useCallback(() => {
    setCurrentPosition(0);
    setShowAll(false);
    setIsPlaying(false);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const jumpToStart = useCallback(() => {
    resetPlayback();
  }, [resetPlayback]);

  const jumpToEnd = useCallback(() => {
    setCurrentPosition(segments.length - 1);
    setShowAll(true);
    setIsPlaying(false);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [segments.length]);

  const moveForward = useCallback(() => {
    if (currentPosition < segments.length - 1) {
      setCurrentPosition(prev => prev + 1);
      setShowAll(false);
    }
  }, [currentPosition, segments.length]);

  const moveBackward = useCallback(() => {
    if (currentPosition > 0) {
      setCurrentPosition(prev => prev - 1);
      setShowAll(false);
    }
  }, [currentPosition]);

  const toggleControls = useCallback(() => {
    setIsControlsMinimized(prev => !prev);
    // Ensure proper padding when controls are shown/hidden
    if (containerRef.current) {
      containerRef.current.style.paddingBottom = isControlsMinimized ? '4rem' : '0';
    }
  }, [isControlsMinimized]);

  // Add keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Only handle if not in an input/textarea
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.key) {
        case 'Escape':
          if (isExpanded) toggleExpand();
          break;
        case ' ':
          event.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          moveBackward();
          break;
        case 'ArrowRight':
          moveForward();
          break;
        case 'Home':
          jumpToStart();
          break;
        case 'End':
          jumpToEnd();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isExpanded, togglePlay, moveBackward, moveForward, jumpToStart, jumpToEnd, toggleExpand]);

  // Save position to localStorage
  useEffect(() => {
    if (!showAll) {
      localStorage.setItem('story-position', currentPosition.toString());
    }
  }, [currentPosition, showAll]);

  // Restore position from localStorage on mount
  useEffect(() => {
    const savedPosition = localStorage.getItem('story-position');
    if (savedPosition) {
      const position = parseInt(savedPosition, 10);
      if (!isNaN(position) && position >= 0 && position < segments.length) {
        setCurrentPosition(position);
      }
    }
  }, [segments.length]);

  // Cleanup overflow style on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Restore scroll position when exiting expanded mode
  useEffect(() => {
    if (!isExpanded && lastScrollPosition.current) {
      window.scrollTo(0, lastScrollPosition.current);
    }
  }, [isExpanded]);

  // Auto-scroll when new content appears
  useEffect(() => {
    if (!showAll && containerRef.current) {
      const container = containerRef.current;
      
      // Only auto-scroll if we're already at the bottom
      const isAtBottom = () => {
        const { scrollTop, scrollHeight, clientHeight } = container;
        // Add a small threshold to account for floating point differences
        return (scrollHeight - (scrollTop + clientHeight)) < 10;
      };

      // Store initial scroll position when play starts
      const wasAtBottom = isAtBottom();
      
      if (isPlaying) {
        // Initial scroll if we're at the bottom
        if (wasAtBottom) {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
          });
        }

        // Set up scroll event listener to stop playing if user scrolls up
        const handleScroll = () => {
          if (!isAtBottom() && isPlaying) {
            setIsPlaying(false);
          }
        };

        container.addEventListener('scroll', handleScroll);

        // Set up interval for continuous scrolling while playing
        const scrollInterval = setInterval(() => {
          if (isPlaying && isAtBottom()) {
            container.scrollTo({
              top: container.scrollHeight,
              behavior: 'smooth'
            });
          }
        }, 100);

        return () => {
          container.removeEventListener('scroll', handleScroll);
          clearInterval(scrollInterval);
        };
      }
    }
  }, [currentPosition, showAll, isPlaying]);

  // Prevent Turbopack insertion
  useEffect(() => {
    // Remove Turbopack overlay if it exists
    const overlay = document.getElementById('__turbopack_overlay__');
    if (overlay) {
      overlay.remove();
    }
  }, []);

  const buttonBaseClass = `rounded-full transition-all duration-200 backdrop-blur-sm ${
    isDark 
      ? 'hover:bg-gray-700/50 text-gray-300 border-gray-700/50'
      : 'hover:bg-gray-200/50 text-gray-700 border-gray-300/50'
  }`;

  const tooltipClass = `absolute bottom-full mb-2 px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity ${
    isDark
      ? 'bg-gray-900/95 text-gray-300'
      : 'bg-white/95 text-gray-700 border border-gray-200/50'
  }`;

  return (
    <>
      {/* Fixed Control Toggle Button */}
      <button
        onClick={toggleControls}
        className={`fixed bottom-6 p-3 ${buttonBaseClass} border group ${isDark ? 'bg-gray-900/95' : 'bg-white/95'}`}
        style={{
          zIndex: 9999,
          left: '50%',
          transform: 'translateX(-50%)',
          marginLeft: 'calc(-32.5ch - 3rem)',
          opacity: isControlsMinimized ? 0.5 : 1
        }}
        aria-label={isControlsMinimized ? "Show Controls" : "Hide Controls"}
      >
        {isControlsMinimized ? (
          <ChevronRightIcon className="w-5 h-5" />
        ) : (
          <ChevronLeftIcon className="w-5 h-5" />
        )}
        <div className={tooltipClass}>
          Toggle controls
        </div>
      </button>

      {/* Control Bar */}
      <div 
        className={`fixed bottom-0 transition-all duration-200 ease-in-out ${isDark ? 'bg-gray-900/95 border-t border-white/10' : 'bg-white/95 border-t border-black/10'}`}
        style={{
          backdropFilter: 'blur(8px)',
          boxShadow: isDark 
            ? '0 -4px 6px -1px rgba(0, 0, 0, 0.2), 0 -2px 4px -1px rgba(0, 0, 0, 0.1)'
            : '0 -4px 6px -1px rgba(0, 0, 0, 0.1), 0 -2px 4px -1px rgba(0, 0, 0, 0.05)',
          height: '4rem',
          visibility: isControlsMinimized ? 'hidden' : 'visible',
          zIndex: 9998,
          left: '50%',
          width: 'min(65ch, calc(100% - 2rem))',
          maxWidth: 'calc(100% - 2rem)',
          transform: `translate(-50%, ${isControlsMinimized ? '100%' : '0'})`
        }}
      >
        <div className="h-full px-6 flex items-center justify-between">
          {/* Speed Control */}
          <div className="flex items-center gap-2 group relative">
            <span className={isDark ? 'text-sm text-gray-400' : 'text-sm text-gray-600'}>Speed:</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className={`${isDark ? 'bg-gray-800/50 border-gray-700/50 text-gray-300' : 'bg-gray-100/50 border-gray-300/50 text-gray-700'} border rounded px-2 py-1 text-sm disabled:opacity-40`}
              disabled={showAll}
            >
              <option value="0.5">0.5x</option>
              <option value="0.75">0.75x</option>
              <option value="1">1x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="2">2x</option>
            </select>
          </div>

          {/* Centered Playback Controls */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-3">
            <button
              onClick={moveBackward}
              className={`p-2.5 ${buttonBaseClass} group relative`}
              aria-label="Previous segment"
              disabled={currentPosition === 0 || showAll}
            >
              <BackwardIcon className="w-5 h-5" />
              <div className={tooltipClass + ' left-1/2 transform -translate-x-1/2'}>
                Previous (←)
              </div>
            </button>

            <button
              onClick={togglePlay}
              className={`p-3 ${buttonBaseClass} ${isDark ? 'bg-gray-800/50' : 'bg-gray-200/50'} group relative`}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              disabled={showAll}
            >
              {isPlaying ? (
                <PauseIcon className="w-6 h-6" />
              ) : (
                <PlayIcon className="w-6 h-6" />
              )}
              <div className={tooltipClass + ' left-1/2 transform -translate-x-1/2'}>
                Play/Pause (Space)
              </div>
            </button>

            <button
              onClick={moveForward}
              className={`p-2.5 ${buttonBaseClass} group relative`}
              aria-label="Next segment"
              disabled={currentPosition === segments.length - 1 || showAll}
            >
              <ForwardIcon className="w-5 h-5" />
              <div className={tooltipClass + ' left-1/2 transform -translate-x-1/2'}>
                Next (→)
              </div>
            </button>

            {!showAll ? (
              <button
                onClick={jumpToEnd}
                className={`p-2.5 ${buttonBaseClass} group relative`}
                aria-label="Show all content"
              >
                <ChevronDoubleRightIcon className="w-5 h-5" />
                <div className={tooltipClass + ' left-1/2 transform -translate-x-1/2'}>
                  Show all (End)
                </div>
              </button>
            ) : (
              <button
                onClick={resetPlayback}
                className={`p-2.5 ${buttonBaseClass} group relative`}
                aria-label="Return to start"
              >
                <ArrowUturnLeftIcon className="w-5 h-5" />
                <div className={tooltipClass + ' left-1/2 transform -translate-x-1/2'}>
                  Reset (Home)
                </div>
              </button>
            )}
          </div>

          {/* Fullscreen Control */}
          <button
            onClick={toggleExpand}
            className={`p-2.5 ${buttonBaseClass} group relative`}
            aria-label={isExpanded ? 'Exit full screen' : 'Enter full screen'}
          >
            {isExpanded ? (
              <ArrowsPointingInIcon className="w-5 h-5" />
            ) : (
              <ArrowsPointingOutIcon className="w-5 h-5" />
            )}
            <div className={tooltipClass + ' right-0'}>
              Toggle fullscreen (Esc)
            </div>
          </button>
        </div>
      </div>

      {/* Progress indicators */}
      {config.progress.showSectionNumbers && (
        <div 
          className={`fixed top-4 left-4 p-2 px-3 rounded-xl text-sm transition-opacity duration-300 ${
            isDark 
              ? 'bg-gray-900/95 text-gray-300 border border-white/10' 
              : 'bg-white/95 text-gray-700 border border-black/10'
          }`}
          style={{
            backdropFilter: 'blur(8px)',
            zIndex: 9998,
            boxShadow: isDark 
              ? '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
              : '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'
          }}
        >
          {showAll ? 'All' : `${currentPosition + 1}/${segments.length}`}
          {config.progress.showPercentage && !showAll && (
            <span className="ml-2">
              ({Math.round((currentPosition + 1) / segments.length * 100)}%)
            </span>
          )}
        </div>
      )}

      {/* Main Content */}
      <div 
        ref={containerRef}
        className={`chat-renderer-container relative ${isExpanded ? 'expanded' : ''} ${backgroundImage ? 'has-background' : ''} ${isDark ? 'bg-gray-900' : 'bg-white'}`}
        style={{
          ...(backgroundImage ? {
            '--bg-image': `url("${backgroundImage}")`,
          } as React.CSSProperties : {}),
          ...(isExpanded ? {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9997,
          } : {}),
          minHeight: '50vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start'
        }}
      >
        <div className={`chat-content ${isExpanded ? 'expanded' : ''} pb-16 flex-grow`}>
          <ChatRenderer 
            segments={segments} 
            initialSegmentsToShow={showAll ? segments.length : Math.max(currentPosition + 1, config.initialSegments)}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            backgroundImage={backgroundImage}
            isExpanded={isExpanded}
            isDark={isDark}
          />
        </div>
      </div>
    </>
  );
};

export default DynamicChatRenderer; 