# Blog System Rebuild

- [x] Fix the contact site
- [ ] Fix Blog aggregation of all conett 
- [ ] Social sharing appropraitely mapped to cards (og) 
- [ ] Ability to copy content with different clicks on it so that it can be shared more easily (save as). 
- [ ] Double check /fix tracking
- [ ] Fix Main page --> Make General
- [ ] Get all of th eother images working
- [ ] Connect with LLM 
- [ ] Unify tags and categories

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
