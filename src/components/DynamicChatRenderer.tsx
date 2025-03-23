'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  PlayIcon, 
  PauseIcon, 
  ArrowsPointingOutIcon, 
  ArrowsPointingInIcon, 
  ChevronUpIcon, 
  ChevronDownIcon,
  BackwardIcon,
  ForwardIcon,
  ArrowUturnLeftIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon
} from '@heroicons/react/24/solid';

// Dynamically import the ChatRenderer component with no SSR
// This is necessary because it uses browser APIs like IntersectionObserver
const ChatRenderer = dynamic(() => import('@/components/ChatRenderer'), { ssr: false });

interface DynamicChatRendererProps {
  segments: string[];
  initialSegmentsToShow?: number;
  backgroundImage?: string;
}

const DynamicChatRenderer = ({ 
  segments, 
  initialSegmentsToShow = 1,
  backgroundImage 
}: DynamicChatRendererProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [isControlsMinimized, setIsControlsMinimized] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const lastScrollPosition = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Add ESC key handler
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isExpanded) {
        toggleExpand();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isExpanded]);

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

  const handleReadAll = useCallback(() => {
    setShowAll(true);
    setIsPlaying(false);
    // Force scroll to top when reading all
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleControls = useCallback(() => {
    setIsControlsMinimized(!isControlsMinimized);
  }, [isControlsMinimized]);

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

  return (
    <div 
      ref={containerRef}
      className={`chat-renderer-container ${isExpanded ? 'expanded' : ''} ${backgroundImage ? 'has-background' : ''}`}
      style={{
        ...backgroundImage ? {
          '--bg-image': `url("${backgroundImage}")`,
        } as React.CSSProperties : {},
        position: isExpanded ? 'fixed' : 'relative',
        top: isExpanded ? '0' : 'auto',
        left: isExpanded ? '0' : 'auto',
        right: isExpanded ? '0' : 'auto',
        bottom: isExpanded ? '0' : 'auto',
        zIndex: isExpanded ? 9999 : 1,
      }}
    >
      <div className={`chat-controls ${isControlsMinimized ? 'minimized' : ''}`}>
        <div className="flex justify-end p-2">
          <button
            onClick={toggleControls}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label={isControlsMinimized ? 'Expand controls' : 'Minimize controls'}
          >
            {isControlsMinimized ? (
              <ChevronDownIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            ) : (
              <ChevronUpIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            )}
          </button>
        </div>
        
        <div className={`controls-content ${isControlsMinimized ? 'hidden' : ''}`}>
          <div className="playback-buttons">
            <button
              onClick={moveBackward}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Previous segment"
              disabled={currentPosition === 0 || showAll}
            >
              <BackwardIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>

            <button
              onClick={togglePlay}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              disabled={showAll}
            >
              {isPlaying ? (
                <PauseIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              ) : (
                <PlayIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              )}
            </button>

            <button
              onClick={moveForward}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Next segment"
              disabled={currentPosition === segments.length - 1 || showAll}
            >
              <ForwardIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>

            {!showAll ? (
              <button
                onClick={jumpToEnd}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Show all content"
              >
                <ChevronDoubleRightIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            ) : (
              <button
                onClick={resetPlayback}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Return to start"
              >
                <ArrowUturnLeftIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Speed:</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className="bg-transparent border border-gray-200 dark:border-gray-700 rounded px-2 py-1 text-sm text-gray-600 dark:text-gray-400"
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

          <button
            onClick={toggleExpand}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label={isExpanded ? 'Exit full screen' : 'Enter full screen'}
          >
            {isExpanded ? (
              <ArrowsPointingInIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            ) : (
              <ArrowsPointingOutIcon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            )}
          </button>
        </div>
      </div>

      <div className="chapter-selector">
        <input
          type="range"
          min="0"
          max={segments.length - 1}
          value={currentPosition}
          onChange={(e) => {
            const newPosition = parseInt(e.target.value);
            setCurrentPosition(newPosition);
            setShowAll(false);
          }}
          className="w-full accent-blue-500 dark:accent-blue-400"
          disabled={showAll}
        />
      </div>

      <div className={`chat-content ${isExpanded ? 'expanded' : ''}`}>
        <ChatRenderer 
          segments={segments} 
          initialSegmentsToShow={showAll ? segments.length : Math.max(currentPosition + 1, initialSegmentsToShow)}
          isPlaying={isPlaying}
          playbackSpeed={playbackSpeed}
          backgroundImage={backgroundImage}
          isExpanded={isExpanded}
        />
      </div>
    </div>
  );
};

export default DynamicChatRenderer; 