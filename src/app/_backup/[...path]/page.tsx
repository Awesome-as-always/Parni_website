import { notFound } from 'next/navigation';
import { logger } from '@/lib/logger';
import { getBlogPosts, normalizeSlug, pathMap, BlogPostProps } from '@/lib/getBlogPosts';
import { contentConfig } from '@/lib/urlUtils';
import BlogList from '@/components/BlogList';

export default async function DocPage({ params }: { params: { path: string[] } }) {
  // Normalize the path segments to handle case sensitivity
  const normalizedPathSegments = params.path.map(segment => normalizeSlug(segment));
  const docPath = normalizedPathSegments.join('/');
  
  // Special handling for content directories - add the intermediate directory if needed
  const { blogContentDir, blogPostsDir } = contentConfig;
  let adjustedDocPath = docPath;
  
  // If this is a blog path but doesn't include the posts directory, add it
  if (docPath.startsWith(`${blogContentDir}/`) && !docPath.startsWith(`${blogContentDir}/${blogPostsDir}/`)) {
    adjustedDocPath = docPath.replace(`${blogContentDir}/`, `${blogContentDir}/${blogPostsDir}/`);
    logger.debug(`Adjusted doc path from ${docPath} to ${adjustedDocPath}`);
  }
  
  // Get all posts
  const allPosts = await getBlogPosts();
  
  // Log the path map for debugging
  logger.debug(`Path map size: ${pathMap.size}`);
  logger.debug(`Looking for path: ${adjustedDocPath}`);
  
  // Try to find the actual path with correct case
  let actualPath = adjustedDocPath;
  if (pathMap.has(adjustedDocPath)) {
    actualPath = pathMap.get(adjustedDocPath)!;
    logger.debug(`Found actual path: ${actualPath}`);
  } else {
    // Try to find a partial match
    let bestMatch = '';
    let bestMatchLength = 0;
    
    for (const [key, value] of pathMap.entries()) {
      if (adjustedDocPath.startsWith(key) && key.length > bestMatchLength) {
        bestMatch = value;
        bestMatchLength = key.length;
      }
    }
    
    if (bestMatch) {
      logger.debug(`Found best partial match: ${bestMatch} for ${adjustedDocPath}`);
      // Use the partial match as the base path
      actualPath = bestMatch;
    } else {
      logger.debug(`No match found in path map for ${adjustedDocPath}`);
    }
  }
  
  // Filter posts that are relevant to the current path
  const relevantPosts = allPosts.filter(post => {
    const normalizedPostSlug = normalizeSlug(post.slug);
    // Include posts that are at this level or in subdirectories
    const result = normalizedPostSlug === normalizeSlug(adjustedDocPath) || 
           normalizedPostSlug.startsWith(normalizeSlug(adjustedDocPath) + '/') ||
           (adjustedDocPath && normalizedPostSlug === normalizeSlug(adjustedDocPath));
    
    if (result) {
      logger.debug(`Found relevant post: ${post.slug} for path: ${adjustedDocPath}`);
    }
    return result;
  });
  
  // If no relevant posts found, return 404
  if (relevantPosts.length === 0) {
    logger.error(`No relevant posts found for path: ${adjustedDocPath}`);
    return notFound();
  }
  
  // Look for an index.md file in the directory
  let rootIndex: BlogPostProps | null = null;
  
  // First, check if there's a post with the exact slug
  rootIndex = relevantPosts.find(post => normalizeSlug(post.slug) === normalizeSlug(adjustedDocPath)) || null;
  
  if (!rootIndex) {
    // For example, if we're at /blog/the-future, look for a post with slug "blog/posts/the-future"
    const directoryName = normalizedPathSegments[normalizedPathSegments.length - 1];
    const possibleSlugs = [
      adjustedDocPath,
      `${adjustedDocPath}/index`,
      // Add other possible slug patterns if needed
    ];
    
    for (const slug of possibleSlugs) {
      const post = relevantPosts.find(p => normalizeSlug(p.slug) === normalizeSlug(slug));
      if (post) {
        rootIndex = post;
        break;
      }
    }
  }
  
  // If we found an index post, render it with its children
  if (rootIndex) {
    logger.debug(`Found index post: ${rootIndex.slug}`);
    
    // Get all posts that are children of this index
    const childPosts = relevantPosts.filter(post => 
      post.slug !== rootIndex!.slug && 
      normalizeSlug(post.slug).startsWith(normalizeSlug(rootIndex!.slug) + '/')
    );
    
    // Add child posts to the index post
    rootIndex.childPosts = childPosts;
    rootIndex.childSlugs = childPosts.map(p => p.slug);
    
    // Render the BlogList component with the index post and its children
    return (
      <BlogList 
        posts={relevantPosts} 
        rootIndex={rootIndex}
      />
    );
  } else {
    // If no index post found, just render all relevant posts
    logger.debug(`No index post found, rendering all ${relevantPosts.length} relevant posts`);
    
    return (
      <BlogList 
        posts={relevantPosts} 
        rootIndex={null}
      />
    );
  }
} 