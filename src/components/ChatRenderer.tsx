'use client';

import React, { useState, useEffect, useRef } from 'react';
import SafeHTML from './SafeHTML';
import { createTypingAnimation } from '@/lib/utils/typingUtils';

interface ChatRendererProps {
  segments: string[];
  initialSegmentsToShow: number;
  isPlaying: boolean;
  playbackSpeed: number;
  backgroundImage?: string;
  isExpanded: boolean;
  isDark: boolean;
}

const ChatRenderer: React.FC<ChatRendererProps> = ({ 
  segments, 
  initialSegmentsToShow,
  isPlaying,
  playbackSpeed,
  backgroundImage,
  isExpanded,
  isDark
}) => {
  const [visibleSegments, setVisibleSegments] = useState<string[]>([]);
  const [currentTypingIndex, setCurrentTypingIndex] = useState(-1);
  const [typedContent, setTypedContent] = useState<string>('');
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize visible segments
  useEffect(() => {
    setVisibleSegments(segments.slice(0, initialSegmentsToShow));
    // If we have segments to show, set the typing index to the last one
    if (initialSegmentsToShow > 0) {
      setCurrentTypingIndex(initialSegmentsToShow - 1);
    }
  }, [segments, initialSegmentsToShow]);

  // Auto-scroll when content changes
  useEffect(() => {
    if (isPlaying && containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isPlaying, typedContent, visibleSegments]);

  // Handle typing animation
  useEffect(() => {
    if (!isPlaying || currentTypingIndex === -1) return;

    const currentSegment = segments[currentTypingIndex];
    if (!currentSegment) return;

    const typeNextChar = () => {
      setTypedContent(prev => {
        if (prev.length >= currentSegment.length) {
          // Move to next segment
          setCurrentTypingIndex(idx => {
            const nextIndex = idx + 1;
            if (nextIndex < segments.length) {
              setVisibleSegments(prev => [...prev, segments[nextIndex]]);
            }
            return nextIndex;
          });
          return '';
        }
        return currentSegment.slice(0, prev.length + 1);
      });
    };

    const delay = 30 / playbackSpeed; // Faster base typing speed
    typingTimeoutRef.current = setTimeout(typeNextChar, delay);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [isPlaying, currentTypingIndex, segments, playbackSpeed, typedContent]);

  return (
    <div 
      className={`chat-segments ${isExpanded ? 'expanded' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {visibleSegments.map((segment, index) => (
        <div
          key={index}
          data-segment-index={index}
          className={`chat-bubble animate-fade-in prose max-w-none mb-6 ${
            backgroundImage ? 'has-background' : ''
          }`}
          style={{
            '--delay': `${index * 100}ms`,
            '--bg-image': backgroundImage ? `url("${backgroundImage}")` : 'none',
            opacity: 1,
            borderLeft: '4px solid #3b82f6',
            background: 'var(--chat-bubble-bg)',
            color: 'var(--chat-bubble-text)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            padding: '1.5rem',
            borderRadius: '1rem',
            margin: '0 auto 1.5rem',
            maxWidth: '65ch',
            '--chat-bubble-bg': isDark ? 'rgba(17, 24, 39, 0.98)' : 'rgba(255, 255, 255, 0.98)',
            '--chat-bubble-text': isDark ? '#e5e7eb' : '#1a1a1a',
          } as React.CSSProperties}
        >
          <SafeHTML html={index === currentTypingIndex ? typedContent : segment} />
        </div>
      ))}
      <div ref={containerRef} style={{ height: '1px', width: '100%' }} />
    </div>
  );
};

export default ChatRenderer; 