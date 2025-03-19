'use client';

import React, { useState, useEffect, useRef } from 'react';
import SafeHTML from './SafeHTML';
import { createTypingAnimation } from '@/lib/utils/typingUtils';

interface ChatRendererProps {
  segments: string[];
  initialSegmentsToShow?: number;
}

const ChatRenderer: React.FC<ChatRendererProps> = ({ 
  segments, 
  initialSegmentsToShow = 1
}) => {
  const [visibleSegments, setVisibleSegments] = useState(1); // Always start with 1
  const [isTyping, setIsTyping] = useState(false);
  const [typedContent, setTypedContent] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastScrollPosition = useRef(0);
  const typingControlsRef = useRef<{ 
    skip: () => void;
    cancel?: () => void;
  } | null>(null);
  const skipInProgressRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Memoize startTypingAnimation to prevent unnecessary recreations
  const startTypingAnimation = React.useCallback((segmentIndex: number) => {
    if (segmentIndex >= segments.length) return;
    
    const currentSegment = segments[segmentIndex];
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
      }
    );
    
    typingControlsRef.current = controls;
  }, [segments]);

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

  // Memoize handleProgression to prevent unnecessary recreations
  const handleProgression = React.useCallback(() => {
    if (isTyping) {
      completeCurrentSegment();
    } else if (visibleSegments < segments.length) {
      setVisibleSegments(prev => prev + 1);
    }
  }, [isTyping, visibleSegments, segments.length, completeCurrentSegment]);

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

  return (
    <div className="chat-renderer" ref={containerRef}>
      {segments.slice(0, visibleSegments).map((segment, index) => (
        <div 
          key={index} 
          className={`chat-segment ${index === visibleSegments - 1 && isTyping ? 'is-typing' : ''}`}
          style={{ 
            animationDelay: `${index * 0.3}s`,
          }}
        >
          <div className="chat-bubble">
            <div className="prose max-w-none dark:prose-invert">
              <SafeHTML html={typedContent[index] || ''} />
              {index === visibleSegments - 1 && isTyping && (
                <span className="typing-cursor"></span>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {visibleSegments < segments.length && (
        <div className="continue-container">
          <div 
            className="reveal-more-button"
            onClick={handleRevealMore}
          >
            <div className="arrow-container">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="24" 
                height="24" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="arrow-down"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <polyline points="19 12 12 19 5 12"></polyline>
              </svg>
            </div>
            <span>{isTyping ? 'Skip typing' : 'Continue'}</span>
          </div>
        </div>
      )}
      
      {isLastSegment && !isTyping && (
        <div className="typing-box-active">
          <div className="typing-box-input" contentEditable={true} suppressContentEditableWarning={true}>
            Type your response here...
          </div>
          <button className="typing-box-send">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatRenderer; 