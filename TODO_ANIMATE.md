# Animation and UX Improvements

## Configuration Schema
```yaml
story_config:
  autoPlay: false
  defaultSpeed: 1
  initialSegments: 1
  theme: 'dark' | 'light' | 'system'
  transitionSpeed: 300 # in ms
  controls:
    position: 'top-right'
    showOnHover: true
    mobileTimeout: 3000 # ms before hiding on mobile
  progress:
    showSectionNumbers: true
    showPercentage: true
```

## Critical Chat Renderer Fixes

### Priority 0 - Immediate Fixes
- [ ] Fix scroll behavior issues:
  - [ ] Remove scroll-down pause
  - [ ] Implement proper scroll-up pause with resume on scroll down
  - [ ] Add manual advancement on scroll down when paused
- [ ] Fix autoplay until story:stop marker
- [ ] Fix position tracking and restoration:
  - [ ] Implement proper position state management
  - [ ] Fix play/pause position sync
  - [ ] Add reliable position restoration
- [ ] Add expanded playback speeds:
  - [ ] Add more granular options (0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3)
  - [ ] Add custom speed input option
- [ ] Add blinking block cursor at typing end
- [ ] Implement proper scroll-based play/pause:
  - [ ] Resume play on scroll down after up-scroll pause
  - [ ] Manual advancement on scroll down when paused

### Priority 1 - Architecture Improvements
- [ ] Implement proper state management:
  - [ ] Create dedicated chat store (Zustand)
  - [ ] Separate animation and control logic
  - [ ] Add proper position tracking system
- [ ] Improve component structure:
  - [ ] Split into smaller, focused components
  - [ ] Create dedicated playback controller
  - [ ] Implement proper typing animation system
- [ ] Add proper scroll management:
  - [ ] Use IntersectionObserver for visibility
  - [ ] Implement efficient scroll handlers
  - [ ] Add proper scroll restoration

## Priority 2 - Enhanced Features
- [ ] Progress visualization
  - [ ] Fixed position progress bar at top
  - [ ] Show current section number
  - [ ] Sync with scroll position
  - [ ] Mobile-friendly touch areas
  - [ ] Clear indication in "show all" mode
- [ ] Remember reading position (localStorage)
  - [ ] Save section number
  - [ ] Save scroll position
  - [ ] Restore on return
- [ ] Basic theater mode
- [ ] Keyboard shortcuts (arrow keys, space for play/pause)
- [ ] Custom font implementation
- [ ] Reading time estimate

## Priority 3 - Mobile and UX
- [ ] Enhanced mobile experience
  - [ ] Swipe navigation
  - [ ] Tap zones for controls
  - [ ] Mobile-optimized progress bar
- [ ] Dynamic background effects
  - [ ] Mood-based colors
  - [ ] Subtle transitions
- [ ] Text customization
  - [ ] Size controls
  - [ ] Line spacing
  - [ ] Width constraints
- [ ] Auto-scroll with reading speed detection
- [ ] Different color themes
  - [ ] Light/Dark/Sepia
  - [ ] Custom theme support

## Priority 4 - Advanced Features
- [ ] Ambient effects
  - [ ] Subtle particles
  - [ ] Background animations
  - [ ] Performance-conscious
- [ ] Bookmarking system
  - [ ] Save multiple positions
  - [ ] Quick jump functionality
- [ ] High contrast mode
- [ ] Position mini-map
- [ ] Basic annotations
- [ ] Screen reader optimization
- [ ] Text-to-speech
- [ ] Haptic feedback
- [ ] Sound effects
- [ ] Advanced annotations
- [ ] Dyslexia support

## Technical Implementation Notes

### State Management
```typescript
interface ChatState {
  isPlaying: boolean;
  currentPosition: number;
  playbackSpeed: number;
  showAll: boolean;
  segments: string[];
  stopIndex: number;
  wasPlaying: boolean;
  
  // Actions
  play: () => void;
  pause: () => void;
  setPosition: (pos: number) => void;
  setSpeed: (speed: number) => void;
}
```

### Component Structure
- ChatContainer (main wrapper)
- ChatRenderer (typing animation)
- PlaybackControls (speed, play/pause)
- ProgressIndicator (position/progress)
- ScrollManager (scroll behavior)
- TypedContent (cursor animation)

### Technical Dependencies
- Animation libraries (Framer Motion/GSAP)
- Local storage management
- Touch gesture handling
- Audio processing
- Accessibility standards
- Zod/TypeScript for config validation
- Zustand for state management

### Implementation Guidelines
- Use throttling for scroll handlers
- Implement proper cleanup in useEffect
- Use transform/opacity for smooth animations
- Test on various devices/browsers
- Consider will-change for performance
- Use CSS variables for dynamic values
- Follow mobile-first approach
- Maintain accessibility throughout
- Implement proper error boundaries
- Add comprehensive logging for debugging
- Use proper TypeScript types throughout
- Add unit and integration tests 

# REQUIREMENTS Chat Animation Flow Specification

## Initial State
1. On page load:
   - Show initial N segments (based on initialSegmentsToShow)
   - Last visible segment should be centered in view
   - Show a faded placeholder for the next segment with a blinking cursor at its start
   - All previous segments should be fully visible with no cursor
   - If starting from the beginning, navigate to the position in code that says ---story:stop---

## Scroll Behavior
1. Manual Scrolling:
   - When user scrolls down:
     - If not at a segment boundary, smooth scroll to next segment
     - If at segment boundary, advance to next segment
     - Maximum scroll should only advance one segment at a time
     - Debounce scroll events (150-200ms) to prevent rapid advancement
   
   - When user scrolls up:
     - If not at a segment boundary, smooth scroll to previous segment
     - If at segment boundary, move to previous segment
     - Maximum scroll should only retreat one segment at a time
     - Maintain same debounce as scroll down

2. Auto-Scrolling:
   - During playback, auto-scroll should smoothly center the active segment
   - When segment changes, smooth scroll to center the new segment
   - Auto-scroll should be disabled while user is manually scrolling

## Typing Animation
1. Cursor Behavior:
   - When paused:
     - Show blinking cursor at start of next untyped segment
     - No cursor on completed segments
     - Next segment should be slightly faded but cursor should be their waiting 'play' or 'next'
   
   - During typing:
     - Show blinking cursor at end of currently typing text
     - Cursor should move with each new character
     - No cursor on completed segments
     - No cursor on future segments

2. Text Appearance:
   - Characters should appear one at a time
   - HTML formatting should be preserved during typing except...
   - No visible HTML tags during typing
   - Typing speed should scale with playbackSpeed
   - Base typing speed: ~30 characters per second at 1x speed

## Play/Pause Behavior
1. Play Button:
   - When clicked:
     - Start typing from current segment if paused mid-segment
     - Begin new segment if at segment boundary
     - Smoothly scroll active segment to center
     - Show typing cursor at end of typing position
   
   - During playback:
     - Complete current segment typing
     - Pause briefly between segments (200-300ms)
     - Automatically advance to next segment
     - Continue until reaching the end or user pauses

2. Pause Button:
   - When clicked:
     - Stop typing animation immediately
     - Maintain current typed text
     - Show cursor at start of next segment
     - Keep current scroll position

## Segment Transitions
1. Completing a Segment:
   - Finish typing current segment
   - Brief pause (200-300ms)
   - Fade in next segment
   - Move cursor to start of new segment
   - Smooth scroll to center new segment
   - If 'playing' start typing within segment

2. Segment States:
   - Completed: Fully visible, no cursor
   - Active: Currently typing, cursor at typing position
   - Next: Faded, cursor at start (when paused)
   - Future: Hidden

## Visual Feedback
1. Active Segment:
   - Full opacity
   - Distinct background
   - Visible typing cursor during animation
   - Centered in viewport during playback

2. Next Segment (When Paused):
   - Reduced opacity (50%)
   - Blinking cursor at start
   - Visible but distinct from active segment
   - Centered in viewport

3. Previous Segments:
   - Full opacity
   - No cursor
   - Normal background
   - Scrollable but not auto-focused

## Error States & Edge Cases
1. Last Segment:
   - Complete typing animation
   - Remove cursor after completion
   - No next segment placeholder
   - Maintain scroll position

2. First Segment:
   - Prevent scrolling above first segment
   - No previous segment placeholder
   - Start typing immediately on play

3. Rapid Interaction:
   - Debounce scroll events
   - Handle rapid play/pause toggles gracefully
   - Maintain smooth animations during speed changes
   - Prevent multiple segments from activating simultaneously

## Performance Considerations
1. Scroll Performance:
   - Maintain 60fps during smooth scrolling
   - Prevent scroll jank during typing animation
   - Efficient scroll event handling
   - Proper debouncing of scroll events

2. Animation Performance:
   - Use requestAnimationFrame for typing animation
   - Efficient cursor positioning calculation
   - Smooth segment transitions
   - Proper cleanup of animation frames

3. Resource Management:
   - Clear timeouts and intervals on unmount
   - Remove event listeners when not needed
   - Cancel animations when component updates
   - Prevent memory leaks from accumulated listeners 

## Implementation Tasks

### 1. Cursor and Typing Animation
```typescript
interface TypingState {
  isTyping: boolean;
  currentChar: number;
  displayedContent: string;
  cursorPosition: number;
}

// Implementation Requirements:
// - Use requestAnimationFrame for smooth animation
// - Track actual rendered text width for cursor
// - Handle HTML content without showing tags
// - Scale typing speed with playbackSpeed
// - Base speed: 30 chars/sec at 1x
```

- [ ] Fix cursor positioning:
  - [ ] Implement text width measurement for accurate cursor position
  - [ ] Add cursor state management in TypedContent
  - [ ] Handle HTML content properly during typing
  - [ ] Ensure cursor stays at end of typing text
  - [ ] Add proper cursor fade/blink timing

### 2. Scroll Behavior
```typescript
interface ScrollState {
  isScrolling: boolean;
  lastScrollTime: number;
  scrollDirection: 'up' | 'down' | null;
  targetSegment: number;
}

// Implementation Requirements:
// - Debounce scroll events (150-200ms)
// - Use IntersectionObserver for segment visibility
// - Implement smooth scroll with proper easing
// - Handle manual and auto-scroll separately
```

- [ ] Implement proper scroll management:
  - [ ] Add scroll debounce with configurable threshold
  - [ ] Implement segment boundary detection
  - [ ] Add smooth scroll transitions
  - [ ] Handle manual scroll interruption
  - [ ] Prevent multiple rapid scrolls

### 3. Segment State Management
```typescript
interface SegmentState {
  status: 'completed' | 'active' | 'next' | 'future';
  progress: number;  // 0-1 for typing progress
  isVisible: boolean;
  opacity: number;
}

// Implementation Requirements:
// - Track segment states independently
// - Handle transitions between states
// - Manage visibility and opacity
// - Control typing progress
```

- [ ] Implement segment state system:
  - [ ] Create segment state manager
  - [ ] Add state transitions
  - [ ] Handle visibility changes
  - [ ] Manage typing progress
  - [ ] Control segment opacity

### 4. Playback Control
```typescript
interface PlaybackState {
  isPlaying: boolean;
  speed: number;
  currentSegment: number;
  wasPlaying: boolean;
  transitionDelay: number;
}

// Implementation Requirements:
// - Handle play/pause transitions
// - Manage segment advancement
// - Control typing speed
// - Handle interruptions
```

- [ ] Implement playback system:
  - [ ] Add play/pause state management
  - [ ] Implement segment transitions
  - [ ] Add speed control
  - [ ] Handle edge cases (first/last segment)
  - [ ] Add transition delays

### 5. Performance Optimization
```typescript
interface PerformanceConfig {
  scrollThrottle: number;
  animationFrameRate: number;
  transitionDuration: number;
  cleanupInterval: number;
}

// Implementation Requirements:
// - Use efficient animation techniques
// - Implement proper cleanup
// - Handle resource management
// - Optimize render cycles
```

- [ ] Add performance improvements:
  - [ ] Implement proper animation frame management
  - [ ] Add cleanup for unused resources
  - [ ] Optimize scroll handling
  - [ ] Add proper event listener cleanup
  - [ ] Implement render optimization

### 6. Error Handling and Edge Cases
```typescript
interface ErrorState {
  lastError: Error | null;
  recoveryAttempts: number;
  isRecovering: boolean;
}

// Implementation Requirements:
// - Handle all edge cases
// - Implement error recovery
// - Maintain state consistency
// - Prevent invalid states
```

- [ ] Implement error handling:
  - [ ] Add error boundaries
  - [ ] Handle edge cases
  - [ ] Implement recovery mechanisms
  - [ ] Add state validation
  - [ ] Handle interruptions 