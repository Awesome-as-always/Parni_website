# Blog System Rebuild

- [x] Fix the contact site
- [ ] Social sharing appropriately mapped to cards (og)
- [ ] When hovering over share button add ctrl+copy sharing that will share blog content for pasting into that location. 
   - [ ] Include medium and substack when doing control hover
- [ ] Get breadcrumbs
- [ ] Fix Blog aggregation of all content

- [ ] Ability to copy content with different clicks on it so that it can be shared more easily (save as). 
- [ ] Double check /fix tracking
- [ ] Fix Main page --> Make General
- [ ] Get all of the other images working
- [ ] Connect with LLM 
- [ ] Unify tags and categories
- [ ] Fix admonition rendering (GitHub-style blockquotes not working properly)

## Blog Page Restructuring Plan

### Configuration System
1. Create a `site.config.ts` file to define:
   - Blog aggregation settings
   - Default sorting preferences (chronological, by tags, etc.)
   - Content source directories
   - Landing page location and configuration
   - Custom component mappings
   - Tag display preferences and styling

2. Define configuration schema:
```typescript
interface SiteConfig {
  blog: {
    enabled: boolean;
    sourceDirs: string[];  // e.g., ['docs']
    excludeDirs?: string[];  // e.g., ['docs/images']
    sorting: {
      default: 'date' | 'title' | 'tag';
      options: ('date' | 'title' | 'tag')[];
    };
    pagination: {
      itemsPerPage: number;
      maxPages: number;
    };
    features: {
      tags: boolean;
      categories: boolean;
      search: boolean;
      timeline: boolean;
    };
    tags: {
      display: {
        showInCards: boolean;
        showInHeader: boolean;
        style: 'pill' | 'chip' | 'text';
        maxDisplay: number;
      };
      indexPage: {
        enabled: boolean;
        sorting: {
          type: 'alphabetical' | 'count' | 'recent';
          direction: 'asc' | 'desc';
        };
        grouping: {
          enabled: boolean;
          type: 'category' | 'date' | 'custom';
        };
      };
    };
  };
  landing: {
    source: string;  // e.g., 'docs/index.md'
    layout: 'default' | 'blog' | 'custom';
  };
}
```

### Enhanced Index.md Features

1. Index Page Tag Configuration:
```yaml
---
title: My Collection
description: Collection description
tags:
  enabled: true  # Enable tag features for this index
  display:
    style: pill  # Override default tag style
    location: header  # Where to show tags: header, footer, or both
  sorting:
    enabled: true  # Enable tag-based sorting
    default: tag  # Default sort method
    groupBy: category  # Optional grouping
  filter:
    enabled: true  # Enable tag filtering
    multiSelect: true  # Allow selecting multiple tags
    showEmpty: false  # Hide tags with no content
  include:
    - tag1  # Only show content with these tags
    - tag2
  exclude:
    - internal  # Hide content with these tags
---
```

### Component Updates

1. Enhance BlogList.tsx:
   - Add sorting controls (chronological, tag-based)
   - Implement filtering system
   - Add timeline view option
   - Support pagination
   - Create reusable sub-components:
     - BlogSorter
     - BlogFilter
     - BlogTimeline
     - BlogPagination
     - BlogTagCloud
     - TagFilter (NEW)
     - TagSort (NEW)
     - TagGroup (NEW)
     - TagDisplay (NEW)

2. Create new components:
   - BlogIndex.tsx (main blog page with aggregation)
   - BlogArchive.tsx (timeline/chronological view)
   - BlogTags.tsx (tag-based view/cloud)
   - BlogSearch.tsx (enhanced search interface)
   - TagManager.tsx (NEW - handles tag operations and state)
   - TagCloud.tsx (NEW - visual tag representation)
   - TagFilter.tsx (NEW - filtering interface)
   - TagSort.tsx (NEW - sorting controls)

### Data Structure Updates

1. Enhance post metadata:
   - Add structured date information
   - Improve tag/category system
   - Add reading time estimation
   - Add series/collection support
   - Add related posts functionality
   - Add tag relationships and hierarchies
   - Support tag aliases and synonyms
   - Add tag descriptions and metadata
   - Implement tag inheritance from parent folders

2. Create post indexing system:
   - Build chronological index
   - Build tag index
   - Build category index
   - Build search index
   - Build tag relationship index
   - Cache indices for performance
   - Cache tag hierarchies
   - Index tag usage statistics

### Implementation Phases

Phase 1: Configuration System
- [ ] Create site.config.ts with basic settings
- [ ] Implement configuration validation
- [ ] Add configuration loading to app initialization
- [ ] Test configuration override system
- [ ] Add tag configuration validation
- [ ] Implement tag display preferences

Phase 2: Core Blog Features
- [ ] Implement chronological sorting
- [ ] Add tag-based filtering
- [ ] Create basic timeline view
- [ ] Implement pagination
- [ ] Add basic search functionality
- [ ] Implement tag extraction from index.md
- [ ] Add tag-based content filtering
- [ ] Create tag display components
- [ ] Add tag-based sorting controls

Phase 3: Enhanced Features
- [ ] Implement advanced search with filters
- [ ] Add tag cloud visualization
- [ ] Create archive view with year/month grouping
- [ ] Add series/collection support
- [ ] Implement related posts

Phase 4: Landing Page Integration
- [ ] Move landing page to docs directory
- [ ] Create landing page layouts
- [ ] Implement layout switching
- [ ] Add custom component support

Phase 5: Performance & Polish
- [ ] Implement index caching
- [ ] Add lazy loading for images and content
- [ ] Optimize bundle size
- [ ] Add loading states and transitions
- [ ] Implement error boundaries and fallbacks

### Migration Steps

1. Content Structure:
   - [ ] Move landing page to docs directory
   - [ ] Organize content with proper frontmatter
   - [ ] Add necessary metadata to existing posts
   - [ ] Create initial tag/category structure
   - [ ] Update index.md files with tag configurations
   - [ ] Create tag hierarchy documentation
   - [ ] Standardize tag naming conventions

2. Component Migration:
   - [ ] Update existing BlogList component
   - [ ] Create new required components
   - [ ] Test with different configurations
   - [ ] Document component API

### Testing Plan

1. Unit Tests:
   - Configuration validation
   - Sorting algorithms
   - Filter functions
   - Search functionality
   - Tag extraction and validation
   - Tag-based sorting algorithms
   - Tag filtering logic
   - Tag inheritance rules

2. Integration Tests:
   - Configuration loading
   - Component interactions
   - Data flow
   - Route handling
   - Tag component interactions
   - Tag-based navigation
   - Tag state management

3. E2E Tests:
   - Navigation flows
   - Search and filter operations
   - Content rendering
   - Performance metrics

### Documentation Requirements

1. Configuration Guide:
   - Available options
   - Example configurations
   - Best practices

2. Component Documentation:
   - Props and interfaces
   - Usage examples
   - Customization options

3. Migration Guide:
   - Step-by-step instructions
   - Breaking changes
   - Upgrade paths

## Current Status

The blog system is being rebuilt to support a more flexible and maintainable architecture. The current implementation includes:

- Basic file system reading
- Markdown processing
- HTML conversion
- Directory structure processing
- Slug generation
- Collection association
- Navigation components
- Proper nested collection handling with folder cards
- Smooth page transitions
- Proper excerpt rendering in cards
- Proper index.md handling (displayed at top, not as cards)
- Anti-scraping measures to protect content from unauthorized LLM training
- Improved image handling with consistent path resolution

## Completed Tasks

- ✅ Set up basic file system reading
- ✅ Implement markdown processing
- ✅ Add HTML conversion
- ✅ Create directory structure processing
- ✅ Implement slug generation
- ✅ Add collection association
- ✅ Build navigation components
- ✅ Fix module loading errors
- ✅ Improve mobile navigation
- ✅ Implement proper nested collection handling
- ✅ Fix duplicate collection cards
- ✅ Enhance page transitions with smoother animations
- ✅ Fix excerpt rendering in cards to properly display HTML content
- ✅ Fix page transition bounce with proper container sizing
- ✅ Fix index.md rendering to ensure it's displayed at the top of the page and not as a card
- ✅ Fix card content rendering to properly display HTML content from excerpts
- ✅ Improve index file detection to prevent index files from appearing as cards
- ✅ Implement anti-scraping measures to protect content from LLM training
- ✅ Fix image path resolution for relative paths in markdown content
- ✅ Clean up API route for serving files from docs directory
- ✅ Implement consistent image loading with SafeImage component

## Next Steps

- URL handling (pretty URLs, canonical URLs)
- Metadata and SEO improvements
- Social sharing functionality
- Blog aggregation view
- Performance optimization
- Error handling

## Implementation Notes

- Separation of concerns between content processing and rendering
- Consistent URL structure
- Robust error handling
- Hierarchical display of content
- Prevention of duplicate collection cards
- Configurable content ordering using `.pages` configuration files
- Proper handling of index.md files (displayed at top, not as cards)
- Proper rendering of HTML content in card excerpts
- Consistent image path resolution for both frontmatter and inline markdown images

## Design Insights

- The blog system should maintain a clear hierarchy of content
- Collections should be visually distinct from individual posts
- Navigation should be intuitive and consistent
- Content should be easily discoverable
- Excerpts should properly render HTML content from markdown
- Index.md files provide context for collections and should be displayed at the top
- Images should load consistently regardless of how they are referenced in markdown

## Fixed Issues

- Module loading errors resolved by updating import paths
- Mobile navigation improved with responsive design
- Page transition bounce fixed with proper container sizing and CSS transitions
- Duplicate collection cards eliminated with proper filtering
- Excerpt rendering now properly converts markdown to HTML and displays it in cards
- Index.md files now correctly displayed at the top of the page and not as cards
- Card content now properly displays HTML content from excerpts
- Improved index file detection to prevent index files from appearing as cards
- Fixed image path resolution for relative paths in markdown content
- Cleaned up API route for serving files from docs directory
- Implemented consistent image loading with SafeImage component
- Fixed SafeHTML component to properly handle relative image paths in markdown content

## Remaining Issues

- Left-side bar needs fixing
- Header appearance needs improvement
- Mobile display needs consistency
- Rendering of collections and related posts needs refinement

## Image Handling Principles

- Image paths in frontmatter are resolved based on their format:
  - Absolute paths (starting with `/`) are used as-is
  - Relative paths (starting with `./`) are resolved relative to the section
  - Other paths are assumed to be relative to the section
- Inline images in markdown content are processed by the SafeHTML component to ensure proper path resolution
- The API route for serving files from the docs directory follows a clean, principled approach without special cases
- The SafeImage component provides consistent loading behavior with placeholders and transitions

## Social Sharing & Chat Integration Plan

### Social Share Integration
1. Card Integration:
   - [ ] Add SocialShare component to BlogCard component
   - [ ] Position share button consistently across different card sizes
   - [ ] Ensure proper z-index handling for hover states
   - [ ] Add ShareModal support for mobile devices

2. Mobile Optimization:
   - [ ] Position share button in bottom-right corner (thumb-friendly)
   - [ ] Implement touch-friendly interaction patterns
   - [ ] Add haptic feedback for interactions
   - [ ] Ensure proper spacing from chat button

3. Share Button Features:
   - [ ] Maintain existing social platform support
   - [ ] Add platform-specific share text templates
   - [ ] Implement analytics tracking for shares
   - [ ] Add copy-with-context feature

### Chat Integration
1. Core Chat Features:
   - [ ] Create ChatButton component for site-wide access
   - [ ] Position in bottom-left corner
   - [ ] Implement "Talk with Ian's site" functionality
   - [ ] Add context awareness for current page/content

2. UI/UX Requirements:
   - [ ] Design chat button to complement share button
   - [ ] Implement smooth transitions for chat window
   - [ ] Add loading states and animations
   - [ ] Ensure accessibility compliance

3. Mobile Considerations:
   - [ ] Optimize button placement for mobile
   - [ ] Implement collapsible behavior when scrolling
   - [ ] Add gesture support for chat window
   - [ ] Handle keyboard interactions properly

4. Integration Points:
   - [ ] Connect with existing chat backend
   - [ ] Add content-aware chat initialization
   - [ ] Implement history/context preservation
   - [ ] Add typing indicators and status

### Questions to Resolve:
1. Chat Integration (Low priority):
   - ✓ Chat backend system: Next.js orchestrator with API calls
   - ✓ Chat history: No persistence initially
   - ✓ Context passing: None initially
   - ✓ Authentication: IP-based rate limiting with bot detection, using lower-cost model

2. Design Decisions:
   - ✓ Mobile button collapse: Yes, implement collapsible menu
   - Visual indicators needed for:
     - [ ] When chat is processing/thinking
     - [ ] When new messages are available
     - [ ] When share action is successful
     - [ ] When copy-to-clipboard is successful
   - Content overlap concerns:
     - [ ] How should chat window overlay content?
     - [ ] Should content shift or dim when chat is open?
     - [ ] How to handle chat window on small screens?
   - ✓ Theme awareness: Yes, implement for both buttons

### Implementation Priority Updates

1. High Priority:
   - [ ] Implement collapsible floating buttons for mobile
   - [ ] Add theme-aware styling for both buttons
   - [ ] Implement basic share functionality with platform support
   - [ ] Add ctrl+copy feature for platform-specific sharing

2. Medium Priority:
   - [ ] Add visual feedback for user actions
   - [ ] Implement chat button UI without backend
   - [ ] Add mobile-friendly touch interactions
   - [ ] Implement proper z-index management

3. Low Priority:
   - [ ] Add chat backend integration
   - [ ] Implement bot detection
   - [ ] Add rate limiting
   - [ ] Add analytics tracking

### Component Structure
```typescript
interface FloatingButtonsProps {
  position: 'bottom-left' | 'bottom-right';
  showChat?: boolean;
  showShare?: boolean;
  onChatClick?: () => void;
  onShareClick?: () => void;
  context?: {
    title?: string;
    description?: string;
    tags?: string[];
    url?: string;
  };
}
```
