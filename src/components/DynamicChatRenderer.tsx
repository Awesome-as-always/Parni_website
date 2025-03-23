'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { PlayIcon, PauseIcon, ArrowsPointingOutIcon, ArrowsPointingInIcon, ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/solid';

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
      <div 
        className={`chat-controls ${isControlsMinimized ? 'minimized' : ''}`}
      >
        <div className="flex justify-between items-center p-2">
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
        
        <div className={`controls-content p-4 ${isControlsMinimized ? 'hidden' : ''}`}>
          <div className="flex items-center gap-4">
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
            
            <div className="flex items-center gap-2 flex-1">
              <span className="text-sm text-gray-600 dark:text-gray-400">Speed:</span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                className="w-32 accent-blue-500 dark:accent-blue-400"
                disabled={showAll}
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">{playbackSpeed}x</span>
            </div>

            <button
              onClick={handleReadAll}
              className={`px-4 py-2 rounded-md transition-colors ${
                showAll 
                  ? 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-500 text-white hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700'
              }`}
              disabled={showAll}
            >
              {showAll ? 'All Content Shown' : 'Read All'}
            </button>
          </div>
        </div>
      </div>

      <div 
        className={`chat-content ${isExpanded ? 'expanded' : ''}`}
      >
        <ChatRenderer 
          segments={segments} 
          initialSegmentsToShow={showAll ? segments.length : initialSegmentsToShow}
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