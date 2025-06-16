# Critical Issues

## Comment System & User Engagement




### Bespoke User Management & Chat System
- [ ] **Strategic Decision: Build Custom System**:
  - [ ] **Rationale**: 
    - [ ] Reusable across multiple projects/tools
    - [ ] Full control over features and data
    - [ ] Lower long-term costs than SaaS solutions
    - [ ] No vendor lock-in or API limitations
    - [ ] Perfect integration with existing architecture
  - [ ] **Research phase**:
    - [ ] Search for existing open-source user management solutions to fork/extend
    - [ ] Evaluate architecture patterns (microservices vs monolithic)
    - [ ] Research scalable chat system architectures
    - [ ] Study security best practices for authentication systems


### Custom User Management System
- [ ] **Core Authentication Service**:
  - [ ] Design RESTful authentication API:
    - [ ] JWT-based authentication with refresh tokens
    - [ ] OAuth integration (GitHub, Google, etc.)
    - [ ] Password-based registration with email verification
    - [ ] Two-factor authentication support
    - [ ] Session management and device tracking
  - [ ] Database design:
    - [ ] User profiles with customizable fields
    - [ ] Role-based access control (RBAC)
    - [ ] API key management for service-to-service auth
    - [ ] Audit logging for security compliance
  - [ ] Security features:
    - [ ] Rate limiting and brute force protection
    - [ ] GDPR compliance tools (data export/deletion)
    - [ ] Password policies and rotation
    - [ ] Suspicious activity detection

### Custom Comment & Chat System
- [ ] **Real-time Chat Infrastructure**:
  - [ ] WebSocket-based chat system:
    - [ ] Real-time message delivery
    - [ ] Message persistence and history
    - [ ] File/media sharing capabilities
    - [ ] Message threading for complex discussions
  - [ ] Comment system features:
    - [ ] Nested comment threads
    - [ ] Rich text editing with markdown support
    - [ ] Comment reactions and voting
    - [ ] Comment moderation tools
    - [ ] Spam detection and filtering
  - [ ] Integration architecture:
    - [ ] Webhook system for external integrations
    - [ ] Plugin architecture for extensions
    - [ ] API-first design for multi-platform use

### Automated Response System
- [ ] **AI-Powered Comment Responses**:
  - [ ] Design automated response system architecture:
    - [ ] Create webhook endpoints for comment notifications
    - [ ] Implement comment analysis and classification
    - [ ] Add response generation with context awareness
    - [ ] Create response templates for different content types
  - [ ] Integration options:
    - [ ] OpenAI API for intelligent responses
    - [ ] Claude API for nuanced literary discussions
    - [ ] Custom fine-tuned models for site-specific content
    - [ ] Response personalization based on user history
  - [ ] Response management:
    - [ ] Add manual approval workflow for automated responses
    - [ ] Implement response quality scoring and filtering
    - [ ] Create response analytics and improvement tracking
    - [ ] Add user preference settings for automated interactions


### Technical Architecture & Infrastructure
- [ ] **Microservices Architecture**:
  - [ ] Service separation:
    - [ ] Authentication service (separate repo/package)
    - [ ] Chat/Comment service (separate repo/package)  
    - [ ] User profile service
    - [ ] Notification service
    - [ ] Analytics service
  - [ ] Inter-service communication:
    - [ ] REST APIs with OpenAPI specifications
    - [ ] Event-driven architecture with message queues
    - [ ] Service discovery and load balancing
    - [ ] Centralized logging and monitoring

### Deployment & Infrastructure
- [ ] **Self-Hosted Solution**:
  - [ ] Containerization:
    - [ ] Docker containers for each service
    - [ ] Docker Compose for local development
    - [ ] Kubernetes manifests for production
  - [ ] Database strategy:
    - [ ] PostgreSQL for user data and comments
    - [ ] Redis for session storage and caching
    - [ ] Consider database per service pattern
  - [ ] Infrastructure as Code:
    - [ ] Terraform/Pulumi for cloud resources
    - [ ] CI/CD pipelines for automated deployment
    - [ ] Backup and disaster recovery strategies
  - [ ] Cost optimization:
    - [ ] Resource scaling based on usage
    - [ ] CDN for static assets
    - [ ] Database connection pooling

### Repository Structure & Open Source Strategy
- [ ] **Multi-Repository Architecture**:
  - [ ] Core repositories:
    - [ ] `user-management-service` - Authentication and user profiles
    - [ ] `chat-comment-service` - Real-time messaging and comments
    - [ ] `notification-service` - Email, push, in-app notifications
    - [ ] `admin-dashboard` - Management interface for all services
  - [ ] Integration packages:
    - [ ] `@yourorg/auth-client` - Frontend authentication library
    - [ ] `@yourorg/chat-client` - Frontend chat components
    - [ ] `@yourorg/user-hooks` - React hooks for user management
  - [ ] Documentation and examples:
    - [ ] Comprehensive API documentation
    - [ ] Integration guides for different frameworks
    - [ ] Example implementations (Next.js, React, Vue)


## Packaging & Distribution

### Site as Reusable Package
- [ ] **Package Architecture**:
  - [ ] Create distributable Next.js blog package:
    - [ ] Isolate core blog functionality from site-specific content
    - [ ] Create proper package structure with clear separation
    - [ ] Add comprehensive configuration system for customization
    - [ ] Implement theme system for easy visual customization
  - [ ] Content separation strategy:
    - [ ] Move site-specific content to separate `content` branch
    - [ ] Create content loading system that works with different sources
    - [ ] Add support for multiple content repositories
    - [ ] Implement content validation and schema checking
  - [ ] Package features:
    - [ ] NPM package with CLI setup tool
    - [ ] Template system for quick site generation
    - [ ] Plugin architecture for extending functionality
    - [ ] Docker containerization for easy deployment

### Documentation & Examples
- [ ] **Package Documentation**:
  - [ ] Create comprehensive package documentation:
    - [ ] Installation and setup guide
    - [ ] Configuration reference with all options
    - [ ] Content structure and frontmatter specifications
    - [ ] Theming and customization guide
    - [ ] API reference for extensibility
  - [ ] Example implementations:
    - [ ] Minimal blog example
    - [ ] Full-featured site with all components
    - [ ] Custom theme examples
    - [ ] Integration examples (analytics, comments, etc.)

### Deployment & Distribution
- [ ] **Package Distribution**:
  - [ ] Prepare for NPM publication:
    - [ ] Package.json configuration and dependencies
    - [ ] Build system for distributable package
    - [ ] Automated testing for package integrity
    - [ ] Version management and release automation
  - [ ] Integration with original source:
    - [ ] Reference implementation based on [nextjs-github-markdown-blog](https://github.com/Dicklesworthstone/nextjs-github-markdown-blog)
    - [ ] Maintain compatibility with original architecture
    - [ ] Add improvements and new features as extensions
    - [ ] Create migration guide from original to packaged version




### Dynamic Story Extension - Resonance 7
- [ ] **Interactive Story Continuation**:
  - [ ] Extend Resonance 7 with dynamic chat interface:
    - [ ] Create story-aware chat component at end of resonance_7.md
    - [ ] Implement character persistence (R-7 personality and knowledge)
    - [ ] Add story context injection for AI responses
    - [ ] Create seamless transition from static story to interactive chat
  - [ ] Advanced story features:
    - [ ] Multi-character dialogue system (R-7, Dr. Chen, Archivist Keene)
    - [ ] Story branching based on user choices and questions
    - [ ] Integration with existing chat animation system
    - [ ] Save and resume story conversations
    - [ ] Export story conversations as additional content
  - [ ] Technical implementation:
    - [ ] Extend chat renderer to support story mode
    - [ ] Add story-specific prompts and context management
    - [ ] Implement character switching and dialogue attribution
    - [ ] Create story analytics and progression tracking

### User Engagement & Personalization  
- [ ] **Enhanced User Experience**:
  - [ ] Personalization features:
    - [ ] Reading history and bookmarks across all integrated sites
    - [ ] Personalized content recommendations
    - [ ] User-specific UI preferences and themes
    - [ ] Cross-site activity tracking and analytics
  - [ ] Social features:
    - [ ] User profiles with customizable information
    - [ ] Following other users across integrated platforms
    - [ ] User-generated content and sharing
    - [ ] Community features and user groups


## Search System Issues
- [x] RSS feed
- [ ] Better navigation - Better summary sections of everything, particularly for mobile. 
- [ ] Fix Homepage
- [ ] Pre-recorded readings 
- [ ] Finalize content already present. 
- [ ] Get to sharing. 
- [ ] Get diagrams working again .
- [ ] Fix optimization / graph share
- [ ] SEO optimizaion checks for the content
- [ ] Make an image serving location with Supabase
- [ ] IDEMpotent URL for content to map it properly

- MAYBE
For content that has music 'media' can you add an easy 'play' button that will just play on the collection/folder card there instead of loading it? Maybe this would open a 'popup' that goes to the top for the things like 'soundcloud' that are displayed. 


- [x] Fix search result quality and relevance
  - [x] Improved search algorithm with scoring system
  - [x] Added better handling of partial word matches
  - [x] Consistent search behavior between search bar and search page
  - [x] Added proper Enter key handling for search
  - [x] Ensured "See all results" always appears in dropdown
  - [x] Made search algorithms consistent between dropdown and page
- [x] Ensure search works across all sections
- [ ] Add proper search result highlighting
- [x] Fix mobile search experience
- [x] Evaluate mobile search improvements

## Mobile Improvements
- [x] Fix mobile search experience
  - [x] Replaced "esc to close" keyboard hint with a proper close button
  - [x] Improved touch-friendly interaction for search modal
- [ ] Improve mobile navigation menu animation and transitions
- [ ] Optimize image loading and sizing on mobile
- [ ] Add better touch interaction for mobile carousels/sliders
- [ ] Implement mobile-specific layouts for complex pages
- [x] Fix mobile bottom navigation spacing and alignment
- [ ] Ensure consistent typography scaling on small screens
- [x] Add proper viewport handling for iOS address bar

---

# Blog System Rebuild

Add to todo: TTS rendering system that puts information in a manner that can be hosted/shared. 

## High Priority Tasks

- [ ] Social sharing integration:
  - [ ] Fix visibility of share buttons:
    - [ ] Update to simple-style icons for better visual consistency: Make these night/day aware mode and black/white/grey versions
    - [x] Add hover-triggered share button on blog cards
      - [x] Make this look good - presently it has bad hovering behavior. It should fade out everything other than the local share circle to make it easy. 
      - [x] Position the share icon more inside the share card for better visual balance
      - [ ] Make this not circle on mobile devices but use a standard modal (it doesn't work. )
    - [ ] Add persistent share button on collection and blog 
    - [ ] Add platform-specific content formatting
      - [ ] Enable appropriate sharing behavior with the content-stubs being filled properly (according general to example_share.tsx)  
       - [ ] Make it so that content is populated and we're populating the appropriate OG (etc) content for the cards. 
    - [ ] Enable COMMAND+hover for additional platforms (Medium, Substack) as originally intended (not ctrl as ctrl clicking is bad)
    - [ ] Fix the floating share button positioning - currently fixed at the bottom instead of bottom-right, sh
    - [ ] Implement scroll-aware behavior (show on scroll up, hide on scroll down)
  ould be fixed on screen. Moving down would make it fade  away (so that it is not distracting) but moving up would make it reappear
    - [ ] Add copy success indicators and tooltips. Make it so these are enlarging the share icon and make it look like something happened on that, not using words. 
  - [x] Mobile optimization:
    - [x] Cards looks like shit 
    - [ ] Add floating share button for mobile
    - [ ] Implement touch-friendly interactions
    - [ ] Add collapsible share menu (have one, need to make it click-focus instead of displacing) 
  - [ ] Styling and theming:
    - [x] Add proper z-index management
    - [ ] Implement dark mode support
    - [x] Add transition animations

- [ ] Get it fucking deployed
- [x] Fix ending page aesthetics
- [x] Make it look good on mobile 
- [ ] Get breadcrumbs working
- [ ] Fix Blog aggregation of all content
- [ ] Fix admonition rendering (GitHub-style blockquotes)

## Medium Priority Tasks
- [ ] Add reading time. 
- [ ] Chat Integration:
  - [ ] Create bottom-left drawer chat UI
  - [ ] Implement draggable/resizable chat window
  - [ ] Add content dimming when chat is focused
  - [ ] Add mobile-friendly touch interactions
  - [ ] Implement proper z-index management
- [ ] Fix Main page --> Make General
- [ ] Get all images working with proper handling
- [ ] Implement tag system:
  - [ ] Unify tags and categories
  - [ ] Add tag-based sorting and filtering
  - [ ] Implement tag inheritance and relationships
- [ ] New version that is a 'save as gif' or other things

## Low Priority Tasks
- [ ] Add chat backend integration:
  - [ ] Implement Next.js orchestrator
  - [ ] Add bot detection
  - [ ] Implement IP-based rate limiting
  - [ ] Add analytics tracking
- [ ] Double check/fix tracking
- [ ] Add advanced copy features for content sharing

## Scalability Requirements

### Performance Optimization
1. Server-Side Implementation:
   - [ ] Implement server-side pagination
   - [ ] Create API routes for filtered content delivery
   - [ ] Add sorting parameters to API endpoints
   - [ ] Implement efficient search indexing

2. Data Structure Optimization:
   - [ ] Create lightweight post indices:
     ```typescript
     interface PostIndex {
       slug: string;
       title: string;
       date: string;
       tags: string[];
       excerpt: string;
       readingTime?: number;
       lastModified?: string;
     }
     ```
   - [ ] Implement hierarchical caching:
     - Full content cache
     - Index-only cache
     - Tag relationship cache
   - [ ] Add metadata-only loading for list views
   - [ ] Implement partial content loading for previews

3. Frontend Optimization:
   - [ ] Add virtual scrolling for large lists
   - [ ] Implement infinite scroll with intersection observer
   - [ ] Add progressive loading for images
   - [ ] Implement efficient React state management
   - [ ] Add component-level code splitting

4. Caching Strategy:
   - [ ] Implement Redis/similar for server-side caching
   - [ ] Add browser-side cache management
   - [ ] Implement cache invalidation strategy
   - [ ] Add cache warming for common queries

### API Design
```typescript
interface PaginatedRequest {
  page: number;
  pageSize: number;
  sortBy?: 'date' | 'title' | 'popularity';
  sortOrder?: 'asc' | 'desc';
  tags?: string[];
  search?: string;
}

interface PaginatedResponse {
  items: PostIndex[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
}
```

### Performance Targets
1. Initial Load:
   - Time to First Byte (TTFB): < 100ms
   - First Contentful Paint (FCP): < 1s
   - Largest Contentful Paint (LCP): < 2.5s

2. Runtime Performance:
   - List rendering: < 100ms for 50 items
   - Search response: < 200ms
   - Scroll performance: 60fps
   - Memory usage: < 50MB on client

3. Caching Efficiency:
   - Cache hit ratio: > 90%
   - Cache update time: < 1s
   - Cache invalidation: < 100ms

### Implementation Phases

Phase 1: Basic Scalability
- [ ] Implement basic server-side pagination
- [ ] Create lightweight post indices
- [ ] Add simple caching layer
- [ ] Implement virtual scrolling

Phase 2: Advanced Features
- [ ] Add full-text search indexing
- [ ] Implement hierarchical caching
- [ ] Add advanced filtering and sorting
- [ ] Optimize image loading and processing

Phase 3: Performance Optimization
- [ ] Implement Redis caching
- [ ] Add cache warming strategies
- [ ] Optimize bundle size
- [ ] Implement code splitting

### Monitoring and Analytics
- [ ] Add performance monitoring
- [ ] Implement error tracking
- [ ] Add usage analytics
- [ ] Create performance dashboards

## Current Implementation Status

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

## Social Sharing & Chat Integration Details

### Share Button Requirements
1. Core Features:
   - Floating button in bottom-right (mobile-friendly)
   - Platform-specific sharing templates
   - Ctrl+hover for additional platforms (Medium, Substack)
   - Improved copy-to-clipboard indicators
   - Theme-aware styling

2. Mobile Optimization:
   - Collapsible menu
   - Touch-friendly interactions
   - Proper spacing from chat button
   - Platform-specific mobile handlers

### Chat Button Requirements
1. Core Features:
   - Bottom-left drawer layout
   - Draggable/resizable window
   - Content dimming when focused
   - Minimizable to single line
   - Full-screen support on mobile

2. Technical Implementation:
   - Next.js orchestrator
   - IP-based rate limiting
   - No initial persistence/history
   - Basic bot detection

### Visual Feedback Requirements
- Share success: Open new page or copy and redirect
- Mobile sharing: Open mobile-specific handlers
- Chat states: Minimized, partial, full-screen
- Theme-aware styling for all components

# Share Button Implementation

## Completed Tasks
- [x] Created a new `FloatingShareButton` component for the page-level share button that appears in the bottom right corner
- [x] Updated the `BlogCard` component to show the share button in the top right corner on hover
- [x] Fixed positioning issues with the `SocialShare` component
- [x] Updated terminal pages to use the `FloatingShareButton` instead of `ScrollAwareShare`
- [x] Updated collection pages to use `SocialShare` properly positioned in cards
- [x] Ensured consistent styling and behavior across different components
- [x] Fixed card share buttons to extend beyond card boundaries by removing overflow-hidden
- [x] Updated floating share button to stay visible at top of page and fade out when scrolling down
- [x] Made share buttons visible on mobile by redesigning the menu system
- [x] Added proper z-index management for share buttons
- [x] Ensured card share buttons work correctly on touch devices
- [x] Card Component Standardization (March 18, 2024):
  - Created unified styling for all card types (post cards, folder cards, blog cards)
  - Implemented consistent card sizing, spacing, and responsive behavior
  - Added standardized image handling with consistent aspect ratios
  - Created unified hover effects and transitions
  - Added card-wrapper class for consistent responsive grid layout
  - Improved social share button positioning and behavior
  - Removed duplicate CSS definitions and standardized all card styling
- [x] Card Enhancement and Refinement (March 19, 2024):
  - Refined card dimensions for more compact, professional appearance
  - Improved grid layout for better responsiveness and alignment
  - Enhanced image placeholder system with auto-generated colorful placeholders
  - Added compact mode for share buttons
  - Reduced visual weight with subtler shadows and transitions
  - Optimized spacing and typography for better readability
  - Created consistent card spacing in grid layout

## Remaining Tasks
- [ ] Test share functionality across different social media platforms
- [ ] Add ability to customize share buttons in content metadata

## Design Insights
- The share button should be positioned in the upper right corner of cards and appear on hover
- The floating share button for terminal pages should be positioned in the lower right corner
- Show/hide behavior based on scroll position enhances the user experience without cluttering the UI
- Consistent z-index values are crucial for proper layering of UI elements, especially when components are stacked
- Mobile share buttons require a different UI approach than desktop - dropdown menus work better than circular menus

## Webpack Cache Issues

- [x] Fixed webpack cache issue with CSS files by removing the `.next` directory
- [ ] Consider adding a cache cleanup script to `package.json` to address this issue in the future
- [ ] Investigate root cause of "invalid block type" errors in the webpack cache related to CSS files

# TODO List

## Completed

- ✅ Implemented blog page with infinite scroll pagination and filtering
- ✅ Added tag support for blog posts
- ✅ Created configuration options for the blog in `src/lib/content/blog-config.ts`
- ✅ Implemented search functionality in the blog
- ✅ Integrated tag filtering for blog posts 
- ✅ Built API endpoints for paginated blog posts retrieval

## To Be Done

- [ ] Add more styling options to the blog configuration
- [ ] Implement categories alongside tags
- [ ] Add featured/pinned posts option
- [ ] Improve mobile responsiveness of the blog page
- [ ] Add theme selector for blog display

## Implementation Details

### Blog Page

The new blog page implementation offers:

1. **Configuration**: All blog features can be configured in `src/lib/content/blog-config.ts`
2. **Pagination**: Posts load automatically as the user scrolls
3. **Tag Filtering**: Users can filter posts by tags with a clean UI
4. **Search**: Instant search across post titles, descriptions, and content
5. **Sorting**: Posts can be sorted by date or title

### How to Use

To use the new blog system:

1. Make sure `enabled` is set to `true` in the blog config
2. Add appropriate tags and categories to your markdown posts
3. The blog page will automatically use posts from all sections (or just the ones you specify in the config)
4. Configure post limits, default sorting, and other options in the config file

## Analytics and SEO Implementation

### Google Analytics Setup
- [x] Add Google Analytics base script to layout
- [x] Create analytics utility functions
- [ ] Add .env.local with NEXT_PUBLIC_GOOGLE_ANALYTICS_KEY
- [ ] Test GA implementation in development
- [ ] Verify GA tracking in production

### Event Tracking
- [ ] Implement page view tracking
- [ ] Track outbound link clicks
- [ ] Track file downloads
- [ ] Track search interactions
- [ ] Track section navigation

### Meta Tags and SEO
- [x] Base meta tags implementation
- [ ] Dynamic meta tags for blog posts
- [ ] Dynamic meta tags for section pages
- [ ] Implement JSON-LD structured data
- [ ] Add canonical URLs
- [ ] Implement robots.txt
- [ ] Create/update sitemap.xml

### Privacy and Compliance
- [ ] Add cookie consent banner
- [ ] Update privacy policy for analytics
- [ ] Implement Do Not Track support
- [ ] Add GDPR compliance measures

## Design Insights
- Use Next.js App Router metadata API for dynamic meta tags
- Implement event tracking close to user interaction points
- Keep analytics code modular for easy updates
- Follow privacy-first approach with IP anonymization
- Use TypeScript for better type safety in analytics events

# Development Rules

## Node.js Version Management
- ALWAYS use Node.js version >=20.0.0 for development and deployment
- Add .nvmrc file to project root to enforce Node version
- Run `nvm use` before starting development
- Add pre-commit hook to verify Node version

## Client/Server Component Rules
- NEVER import Node.js built-in modules (fs, path, etc.) in client components
- Mark all components that use server-only features with 'use server' directive
- Keep data fetching and filesystem operations in server components or API routes
- Pass necessary data to client components through props
- Use appropriate data fetching methods (getStaticProps, getServerSideProps) for page-level data

## Component Architecture
- Client components should be pure UI components
- Server components should handle data fetching and processing
- Use proper boundaries between client and server components
- Document component dependencies clearly
