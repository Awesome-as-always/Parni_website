import { useCallback } from 'react';
import {
  PlayIcon,
  PauseIcon,
  BackwardIcon,
  ForwardIcon,
  ChevronDoubleRightIcon,
  ArrowUturnLeftIcon,
} from '@heroicons/react/24/solid';

interface ChatControlsProps {
  isPlaying: boolean;
  currentPosition: number;
  totalSegments: number;
  playbackSpeed: number;
  showAll: boolean;
  onPlay: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onShowAll: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export const ChatControls: React.FC<ChatControlsProps> = ({
  isPlaying,
  currentPosition,
  totalSegments,
  playbackSpeed,
  showAll,
  onPlay,
  onPrevious,
  onNext,
  onShowAll,
  onReset,
  onSpeedChange,
}) => {
  return (
    <div className="chat-controls">
      <div className="playback-buttons">
        <button
          onClick={onPrevious}
          className="control-button"
          aria-label="Previous segment"
          disabled={currentPosition === 0 || showAll}
        >
          <BackwardIcon className="w-5 h-5" />
        </button>

        <button
          onClick={onPlay}
          className="control-button"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          disabled={showAll}
        >
          {isPlaying ? (
            <PauseIcon className="w-6 h-6" />
          ) : (
            <PlayIcon className="w-6 h-6" />
          )}
        </button>

        <button
          onClick={onNext}
          className="control-button"
          aria-label="Next segment"
          disabled={currentPosition === totalSegments - 1 || showAll}
        >
          <ForwardIcon className="w-5 h-5" />
        </button>

        {!showAll ? (
          <button
            onClick={onShowAll}
            className="control-button"
            aria-label="Show all content"
          >
            <ChevronDoubleRightIcon className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={onReset}
            className="control-button"
            aria-label="Return to start"
          >
            <ArrowUturnLeftIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="speed-control">
        <select
          value={playbackSpeed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="speed-select"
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
    </div>
  );
}; 