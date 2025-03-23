import React, { useState, useEffect, useRef } from 'react';
import { ChatBubble } from './ChatBubble';
import { ChatControls } from './ChatControls';
import { ChapterSelector } from './ChapterSelector';
import '../styles/index.css';

interface ChatRendererProps {
  segments: string[];
  autoPlay?: boolean;
  initialSpeed?: number;
}

export const ChatRenderer: React.FC<ChatRendererProps> = ({
  segments,
  autoPlay = false,
  initialSpeed = 1,
}) => {
  const [visibleSegments, setVisibleSegments] = useState<boolean[]>([]);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [playbackSpeed, setPlaybackSpeed] = useState(initialSpeed);
  const [showAll, setShowAll] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisibleSegments(new Array(segments.length).fill(false));
    setCurrentPosition(0);
    setShowAll(false);
  }, [segments]);

  useEffect(() => {
    if (showAll) {
      setVisibleSegments(new Array(segments.length).fill(true));
      setIsPlaying(false);
    }
  }, [showAll, segments.length]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && !showAll && currentPosition < segments.length) {
      timer = setTimeout(() => {
        handleNext();
      }, 2000 / playbackSpeed);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentPosition, showAll, playbackSpeed, segments.length]);

  const handleNext = () => {
    if (currentPosition < segments.length - 1) {
      const newVisibleSegments = [...visibleSegments];
      newVisibleSegments[currentPosition + 1] = true;
      setVisibleSegments(newVisibleSegments);
      setCurrentPosition(currentPosition + 1);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrevious = () => {
    if (currentPosition > 0) {
      setCurrentPosition(currentPosition - 1);
    }
  };

  const handlePositionChange = (position: number) => {
    const newVisibleSegments = segments.map((_, index) => index <= position);
    setVisibleSegments(newVisibleSegments);
    setCurrentPosition(position);
  };

  const togglePlayback = () => {
    if (currentPosition === segments.length - 1) {
      handlePositionChange(0);
    }
    setIsPlaying(!isPlaying);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
    if (!isExpanded) {
      setTimeout(() => {
        containerRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`chat-renderer-container ${isExpanded ? 'expanded' : ''}`}
    >
      <div className="chat-content">
        {segments.map((content, index) => (
          <ChatBubble
            key={`${content.substring(0, 20)}-${index}`}
            content={content}
            isVisible={visibleSegments[index]}
          />
        ))}
      </div>
      
      <ChatControls
        isPlaying={isPlaying}
        currentPosition={currentPosition}
        totalSegments={segments.length}
        playbackSpeed={playbackSpeed}
        showAll={showAll}
        onPlay={togglePlayback}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onSpeedChange={setPlaybackSpeed}
        onShowAll={() => setShowAll(true)}
        onReset={() => {
          setShowAll(false);
          handlePositionChange(0);
        }}
      />
      
      <ChapterSelector
        currentPosition={currentPosition}
        totalSegments={segments.length}
        showAll={showAll}
        onPositionChange={handlePositionChange}
      />
    </div>
  );
}; 