'use client';

import React, { useState, useEffect, useRef } from 'react';
import SafeHTML from './SafeHTML';
import { createTypingAnimation } from '@/lib/utils/typingUtils';

interface ChatRendererProps {
  segments: string[];
  initialSegmentsToShow?: number;
  isPlaying?: boolean;
  playbackSpeed?: number;
  backgroundImage?: string;
  isExpanded?: boolean;
}

const ChatRenderer: React.FC<ChatRendererProps> = ({ 
  segments, 
  initialSegmentsToShow = 1,
  isPlaying = false,
  playbackSpeed = 1,
  backgroundImage,
  isExpanded = false
}) => {
  const [visibleSegments, setVisibleSegments] = useState(initialSegmentsToShow);
  const [isTyping, setIsTyping] = useState(false);
  const [typedContent, setTypedContent] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastScrollPosition = useRef(0);
  const typingControlsRef = useRef<{ 
    skip: () => void;
    cancel?: () => void;
    pause?: () => void;
    resume?: () => void;
  } | null>(null);
  const skipInProgressRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const segmentsRef = useRef<string[]>(segments);

  // Update segments ref when segments change
  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  // Initialize typed content when segments change
  useEffect(() => {
    setTypedContent(segments.map((segment, index) => 
      index < visibleSegments ? segment : ''
    ));
  }, [segments, visibleSegments]);

  // Memoize startTypingAnimation to prevent unnecessary recreations
  const startTypingAnimation = React.useCallback((segmentIndex: number) => {
    if (segmentIndex >= segmentsRef.current.length) return;
    
    const currentSegment = segmentsRef.current[segmentIndex];
    setIsTyping(true);
    typingControlsRef.current?.cancel?.(); // Cancel any existing animation
    
    const controls = createTypingAnimation(
      currentSegment,
      (content) => {
        setTypedContent(prev => {
          const newTypedContent = [...prev];
          newTypedContent[segmentIndex] = content;
          return newTypedContent;
        });
      },
      () => {
        setIsTyping(false);
        typingControlsRef.current = null;
        // Ensure the final content is set
        setTypedContent(prev => {
          const newTypedContent = [...prev];
          newTypedContent[segmentIndex] = segmentsRef.current[segmentIndex];
          return newTypedContent;
        });
      }
    );
    
    typingControlsRef.current = controls;
  }, []);

  const completeCurrentSegment = () => {
    if (!isTyping) return false;
    
    const currentSegmentIndex = visibleSegments - 1;
    
    // Complete current segment immediately
    setTypedContent(prev => {
      const newTypedContent = [...prev];
      newTypedContent[currentSegmentIndex] = segments[currentSegmentIndex];
      return newTypedContent;
    });
    
    if (typingControlsRef.current?.skip) {
      typingControlsRef.current.skip();
    } else {
      // Force completion if skip isn't available
      setIsTyping(false);
      typingControlsRef.current = null;
    }
    
    return true;
  };

  // Handle progression with better state management
  const handleProgression = React.useCallback(() => {
    if (skipInProgressRef.current) return;
    skipInProgressRef.current = true;

    if (isTyping) {
      if (completeCurrentSegment()) {
        setTimeout(() => {
          skipInProgressRef.current = false;
        }, 100);
        return;
      }
    }

    if (visibleSegments < segmentsRef.current.length) {
      setVisibleSegments(prev => {
        const newValue = prev + 1;
        return newValue;
      });
    }

    setTimeout(() => {
      skipInProgressRef.current = false;
    }, 100);
  }, [isTyping, visibleSegments, completeCurrentSegment]);

  // When segments change, reset typed content
  useEffect(() => {
    setTypedContent(Array(segments.length).fill(''));
    // Start typing the first segment immediately
    if (segments.length > 0) {
      startTypingAnimation(0);
    }
  }, [segments.length, startTypingAnimation]);
  
  // When a new segment becomes visible, start typing it
  useEffect(() => {
    if (visibleSegments > 0) {
      const currentSegmentIndex = visibleSegments - 1;
      startTypingAnimation(currentSegmentIndex);
    }
  }, [visibleSegments, startTypingAnimation]);
  
  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'Space') {
        e.preventDefault();
        handleProgression();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleProgression]);
  
  // Handle scroll events
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const containerBottom = containerRef.current.getBoundingClientRect().bottom;
      const viewportHeight = window.innerHeight;
      const currentScrollY = window.scrollY;
      
      // If scrolling down and near the bottom of the content
      if (currentScrollY > lastScrollPosition.current && 
          containerBottom <= viewportHeight + 100) { // Increased trigger area
        handleProgression();
      }
      
      lastScrollPosition.current = currentScrollY;
    };
    
    // Use both scroll and wheel events for better responsiveness
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', (e: WheelEvent) => {
      if (e.deltaY > 0) { // Scrolling down
        handleScroll();
      }
    }, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleScroll);
    };
  }, [handleProgression]);
  
  // Add touch events for mobile
  useEffect(() => {
    let touchStartY = 0;
    
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      if (!containerRef.current) return;
      
      const touchEndY = e.touches[0].clientY;
      const deltaY = touchStartY - touchEndY;
      
      if (deltaY > 50) { // Swiping up (scrolling down)
        const containerBottom = containerRef.current.getBoundingClientRect().bottom;
        const viewportHeight = window.innerHeight;
        
        if (containerBottom <= viewportHeight + 100) {
          handleProgression();
          touchStartY = touchEndY; // Reset to prevent multiple triggers
        }
      }
    };
    
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [handleProgression]);
  
  const handleRevealMore = () => {
    handleProgression();
  };

  // Determine if we're at the final segment
  const isLastSegment = visibleSegments === segments.length;

  // Effect for handling auto-playback
  useEffect(() => {
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current);
    }

    if (isPlaying && visibleSegments < segments.length) {
      const interval = 3000 / playbackSpeed; // Base interval of 3 seconds, adjusted by speed
      playbackIntervalRef.current = setInterval(() => {
        handleProgression();
      }, interval);
    }

    return () => {
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, visibleSegments, segments.length]);

  // Effect for handling typing speed
  useEffect(() => {
    if (isTyping) {
      if (playbackSpeed !== 1) {
        if (playbackSpeed < 1) {
          typingControlsRef.current?.pause?.();
          setTimeout(() => {
            typingControlsRef.current?.resume?.();
          }, 100 / playbackSpeed);
        } else {
          // For faster speeds, we'll skip to completion
          typingControlsRef.current?.skip?.();
        }
      }
    }
  }, [playbackSpeed, isTyping]);

  // Render chat segments with improved visibility handling
  return (
    <div 
      ref={containerRef}
      className={`chat-renderer-container ${isExpanded ? 'expanded' : ''}`}
      style={backgroundImage ? {
        '--bg-image': `url(${backgroundImage})`,
      } as React.CSSProperties : undefined}
    >
      <div className="chat-renderer">
        {segments.map((segment, index) => {
          const isVisible = index < visibleSegments;
          const content = typedContent[index] || '';
          const isCurrentlyTyping = isTyping && index === visibleSegments - 1;

          if (!isVisible) return null;

          return (
            <div 
              key={`${segment.substring(0, 50)}-${index}`}
              className={`chat-segment ${isCurrentlyTyping ? 'is-typing' : ''}`}
              style={{
                opacity: 1,
                visibility: 'visible',
                transform: 'none'
              }}
            >
              <div className="chat-bubble">
                <div className="prose">
                  <SafeHTML html={content} />
                  {isCurrentlyTyping && (
                    <span className="typing-cursor" />
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {!isLastSegment && (
          <div className="continue-container">
            <button 
              className="reveal-more-button"
              onClick={handleRevealMore}
              style={{
                opacity: 1,
                visibility: 'visible'
              }}
            >
              <div className="arrow-container">
                <svg 
                  className="arrow-down" 
                  width="24" 
                  height="24" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="M7 13l5 5 5-5M7 6l5 5 5-5"/>
                </svg>
              </div>
              <span>Continue Reading</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatRenderer; 