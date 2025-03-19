# Blog System Rebuild Plan

This document outlines a step-by-step approach to rebuild the blog system according to the requirements. Each step is designed to be independently implementable and testable.

## Core Architecture

The blog system will be built around these fundamental concepts:

1. **Sections**: Top-level categories (e.g., blog, projects, musings)
2. **Collections**: Folders that contain posts and/or other collections
3. **Posts**: Individual markdown files

## Implementation Checklist

### Phase 1: Content Processing

- [ ] **Step 1: Basic File System Reading**
  - [ ] Create a function to read markdown files recursively from the filesystem
  - [ ] Handle directory traversal with proper error handling
  - [ ] Normalize file paths for consistent processing
  - [ ] Validation: Compare output with `tree docs/`

- [ ] **Step 2: Markdown Processing**
  - [ ] Implement frontmatter parsing with gray-matter
  - [ ] Extract metadata (title, date, description, categories, tags, etc.)
  - [ ] Support for social sharing blurbs (Facebook, Twitter, LinkedIn)
  - [ ] Validation: Test with sample files containing various frontmatter fields

- [ ] **Step 3: HTML Conversion**
  - [ ] Convert markdown to HTML using remark/rehype
  - [ ] Support for code highlighting, tables, and other markdown features
  - [ ] Implement excerpt generation (using `<!--more-->` tag or first paragraph)
  - [ ] Validation: Test with various markdown features

### Phase 2: Content Structure

- [ ] **Step 4: Directory Structure Processing**
  - [ ] Implement recursive directory traversal
  - [ ] Build a hierarchical representation of the content structure
  - [ ] Handle special cases like index.md files
  - [ ] Validation: Structure should match the filesystem hierarchy

- [ ] **Step 5: Slug Generation**
  - [ ] Create consistent slug generation from file paths
  - [ ] Handle special cases like index.md files
  - [ ] Normalize slugs (lowercase, replace spaces with hyphens)
  - [ ] Support both hyphenated and underscore formats
  - [ ] Validation: Test with various file paths

- [ ] **Step 6: Collection Association**
  - [ ] Associate posts with their parent collections
  - [ ] Build bidirectional relationships (parent → children, child → parent)
  - [ ] Handle nested collections correctly
  - [ ] Validation: Each post should know its parent, and each collection should know its children

### Phase 3: Core Components

- [ ] **Step 7: Basic Page Component**
  - [ ] Create a page component that can render a post
  - [ ] Include title, date, content, and metadata
  - [ ] Support for responsive design
  - [ ] Validation: Navigate to a post URL and verify content renders correctly

- [ ] **Step 8: Collection Component**
  - [ ] Create a component to render a collection of posts
  - [ ] Display a grid of cards for each post in the collection
  - [ ] Include filtering options by tags/categories
  - [ ] Validation: Navigate to a collection URL and verify all posts are displayed

- [ ] **Step 9: Navigation Components**
  - [ ] Implement breadcrumb navigation
  - [ ] Create section navigation
  - [ ] Implement mobile navigation
  - [ ] Validation: Navigate through the site and verify navigation works correctly

### Phase 4: Advanced Features

- [ ] **Step 10: URL Handling**
  - [ ] Implement dynamic routing based on slugs
  - [ ] Handle special cases like index files
  - [ ] Support for canonical URLs
  - [ ] Validation: Test various URL patterns and verify correct content is displayed

- [ ] **Step 11: Metadata and SEO**
  - [ ] Add metadata to pages (title, description, etc.)
  - [ ] Implement OpenGraph and Twitter card support
  - [ ] Generate proper canonical URLs
  - [ ] Validation: Use a metadata validator to verify correct implementation

- [ ] **Step 12: Social Sharing**
  - [ ] Implement social sharing functionality
  - [ ] Support platform-specific sharing text from frontmatter
  - [ ] Include proper sharing metadata
  - [ ] Validation: Test sharing on various platforms

- [ ] **Step 13: Blog Aggregation View**
  - [ ] Create a view that displays posts from all sections
  - [ ] Implement filtering by tags, categories, and sections
  - [ ] Exclude index.md files from the aggregated view
  - [ ] Validation: Verify all posts are displayed correctly

- [ ] **Step 14: Performance Optimization**
  - [ ] Implement caching for file system operations
  - [ ] Use static generation with revalidation
  - [ ] Optimize image loading and processing
  - [ ] Validation: Test performance with Lighthouse

- [ ] **Step 15: Error Handling**
  - [ ] Implement proper error handling for missing files or sections
  - [ ] Create custom 404 pages
  - [ ] Provide fallback content for malformed Markdown
  - [ ] Validation: Test with various error scenarios

## Implementation Details

### Content Processing

The core of the system is the content processing pipeline. Here's a detailed implementation plan:

```typescript
// src/lib/content.ts

export interface PostMetadata {
  title: string;
  date: string;
  description?: string;
  categories?: string[];
  tags?: string[];
  draft?: boolean;
  shareBlurbs?: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
  };
  // Add other metadata fields as needed
}

export interface Post {
  slug: string;
  path: string[];
  content: string;
  html: string;
  excerpt: string;
  metadata: PostMetadata;
  isIndex: boolean;
  childPosts: Post[];
  parentSlug?: string;
  sectionId?: string;
  sectionName?: string;
}

// Function to read all content from the filesystem
export async function getAllContent(): Promise<Post[]> {
  // 1. Read all markdown files recursively
  // 2. Parse frontmatter and content
  // 3. Convert markdown to HTML
  // 4. Generate slugs
  // 5. Build relationships between posts
  // 6. Return array of posts
}

// Function to get content for a specific section
export async function getSectionContent(section: string): Promise<Post[]> {
  const allContent = await getAllContent();
  return allContent.filter(post => post.path[0] === section);
}

// Function to get a specific post by slug
export async function getPostBySlug(slug: string): Promise<Post | null> {
  const allContent = await getAllContent();
  return allContent.find(post => post.slug === slug) || null;
}

// Function to get all child posts for a given slug
export async function getChildPosts(slug: string): Promise<Post[]> {
  const allContent = await getAllContent();
  return allContent.filter(post => post.parentSlug === slug);
}
```

### Directory Processing

The directory processing should be robust and handle all edge cases:

```typescript
// src/lib/filesystem.ts

import fs from 'fs/promises';
import path from 'path';

export async function readDirectoryRecursively(dirPath: string, basePath: string[] = []): Promise<string[]> {
  const files: string[] = [];
  
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    
    if (entry.isDirectory()) {
      // Recursively process subdirectories
      const subDirFiles = await readDirectoryRecursively(
        fullPath, 
        [...basePath, entry.name]
      );
      files.push(...subDirFiles);
    } else if (entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.mdx'))) {
      // Process markdown files
      const relativePath = [...basePath, entry.name].join('/');
      files.push(relativePath);
    }
  }
  
  return files;
}
```

### Slug Generation

Slug generation must be consistent and handle special cases:

```typescript
// src/lib/slugs.ts

export function generateSlug(filePath: string): string {
  // Remove file extension
  let slug = filePath.replace(/\.(md|mdx)$/, '');
  
  // Handle index files
  if (slug.endsWith('/index')) {
    slug = slug.replace(/\/index$/, '');
  }
  
  // Normalize slug
  slug = slug
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/_/g, '-')
    .replace(/[^a-z0-9-/]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  
  return slug;
}

export function generateAllPossibleSlugs(slug: string): string[] {
  // Generate all possible variations of the slug for matching
  return [
    slug,
    slug.replace(/-/g, '_'),
    slug.replace(/_/g, '-'),
  ];
}
```

## Component Structure

### Page Component

The page component should handle both posts and collections:

```tsx
// src/app/[section]/[...slug]/page.tsx

import { getPostBySlug, getChildPosts } from '@/lib/content';
import PostComponent from '@/components/Post';
import CollectionComponent from '@/components/Collection';

export default async function Page({ params }: { params: { section: string; slug: string[] } }) {
  const { section, slug } = params;
  const fullSlug = [section, ...slug].join('/');
  
  // Get the post for this slug
  const post = await getPostBySlug(fullSlug);
  
  if (!post) {
    // Handle 404
    return notFound();
  }
  
  // Get child posts if this is a collection
  const childPosts = await getChildPosts(fullSlug);
  
  // If this post has child posts, it's a collection
  if (childPosts.length > 0) {
    return <CollectionComponent post={post} childPosts={childPosts} />;
  }
  
  // Otherwise, it's a regular post
  return <PostComponent post={post} />;
}
```

### Collection Component

The collection component should display a grid of cards:

```tsx
// src/components/Collection.tsx

import { Post } from '@/lib/content';
import PostCard from '@/components/PostCard';

export default function Collection({ post, childPosts }: { post: Post; childPosts: Post[] }) {
  return (
    <div>
      {/* Display the collection header */}
      <div className="collection-header">
        <h1>{post.metadata.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: post.html }} />
      </div>
      
      {/* Display child posts */}
      <div className="post-grid">
        {childPosts.map(childPost => (
          <PostCard key={childPost.slug} post={childPost} />
        ))}
      </div>
    </div>
  );
}
```

## Testing Strategy

For each phase, implement the following testing strategy:

1. **Unit Tests**: Test individual functions in isolation
2. **Integration Tests**: Test how components work together
3. **Manual Testing**: Navigate through the site and verify functionality

## Incremental Validation

After implementing each step, validate it before moving on:

1. **Step 1**: Verify file listing matches `tree docs/`
2. **Step 2**: Verify frontmatter parsing with a test file
3. **Step 3**: Verify HTML conversion with various markdown features
4. **Step 4**: Verify directory structure matches filesystem
5. **Step 5**: Verify slug generation with various file paths
6. **Step 6**: Verify post relationships are correct
7. **Step 7**: Verify post rendering with a test post
8. **Step 8**: Verify collection rendering with a test collection
9. **Step 9**: Verify navigation works correctly
10. **Step 10**: Verify URL handling with various patterns
11. **Step 11**: Verify metadata with a validator
12. **Step 12**: Verify social sharing on various platforms
13. **Step 13**: Verify blog aggregation view displays all posts correctly
14. **Step 14**: Verify performance with Lighthouse
15. **Step 15**: Verify error handling with various error scenarios

## Critical Implementation Details

### 1. Consistent Slug Handling

The most critical aspect is consistent slug handling. Always:

- Normalize slugs consistently (lowercase, replace spaces with hyphens)
- Handle both hyphenated and underscore formats
- Generate all possible variations for matching
- Handle index files specially (use parent path as slug)

### 2. Robust Collection Association

Ensure robust collection association:

- Associate posts with their parent collections
- Associate collections with their child posts
- Handle nested collections correctly
- Handle index files correctly

### 3. Clear Component Separation

Maintain clear separation between components:

- Post component for individual posts
- Collection component for collections
- Card component for post previews
- Navigation components for breadcrumbs and section navigation

## Potential Pitfalls

Be aware of these potential pitfalls:

1. **Inconsistent Slug Handling**: Ensure slugs are handled consistently throughout the codebase
2. **Missing Associations**: Ensure all posts are properly associated with their parent collections
3. **Incomplete Directory Traversal**: Ensure all directories and files are processed correctly
4. **Incorrect URL Handling**: Ensure URLs are handled correctly, especially for index files
5. **Performance Issues**: Optimize file reading and processing for large content sets

## Differences Between TO_REBUILD.md and REQUIREMENTS.md

After reviewing both documents, here are the key differences and how we'll address them:

1. **Blog Aggregation View**: REQUIREMENTS.md specifies a blog aggregation view that displays posts from all sections, but this is not explicitly mentioned in TO_REBUILD.md. We've added this as Step 13 in our checklist.

2. **Social Sharing Blurbs**: REQUIREMENTS.md provides more detailed specifications for social sharing blurbs (Facebook, Twitter, LinkedIn), which we've incorporated into our metadata interface.

3. **URL Structure**: REQUIREMENTS.md provides more detailed specifications for URL structure, which we've incorporated into our slug generation logic.

4. **Responsive Design**: REQUIREMENTS.md emphasizes responsive design, which we've added to our component implementation plan.

5. **Filtering and Search**: REQUIREMENTS.md mentions filtering and search functionality, which we've added to our collection component implementation.

By following this plan, we'll build a robust blog system that meets all the requirements and avoids the issues encountered in the previous implementation. 