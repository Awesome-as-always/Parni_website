import { getBlogPosts, pathMap } from '@/lib/getBlogPosts';
import { normalizeSlug, normalizeForUrlComparison } from '@/lib/slugUtils';
import BlogList from '@/components/BlogList';
import { notFound } from 'next/navigation';
import { logger } from '@/lib/logger';
import { contentConfig } from '@/lib/urlUtils';

// For debugging purposes
export const dynamic = 'force-dynamic';

export default async function BlogSlugPage({ params }: { params: { slug: string[] } }) {
  // Log the raw params for debugging
  logger.debug('Raw slug params:', params.slug);
  
  const posts = await getBlogPosts();
  
  // Log all available posts for debugging
  logger.debug('Available posts:', posts.map(p => p.slug));
  
  const { blogContentDir, blogPostsDir } = contentConfig;
  
  // Normalize the slug path to handle case sensitivity
  const normalizedSlugPath = params.slug.map(segment => normalizeSlug(segment)).join('/');
  logger.debug(`Blog slug page: normalized slug path: ${normalizedSlugPath}`);
  
  // Add the intermediate directory segment for content URLs
  const adjustedSlugPath = `${blogContentDir}/${blogPostsDir}/${normalizedSlugPath}`;
  logger.debug(`Blog slug page: adjusted slug path: ${adjustedSlugPath}`);
  
  // Also create a URL-friendly version of the path (with underscores converted to hyphens)
  const urlFriendlySlugPath = normalizeForUrlComparison(adjustedSlugPath);
  logger.debug(`Blog slug page: URL-friendly slug path: ${urlFriendlySlugPath}`);
  
  // Special case for super-control
  if (normalizedSlugPath === 'fiction/super-control') {
    logger.debug('Special case for super-control');
    const superControlPost = posts.find(p => p.slug === 'blog/posts/fiction/super_control');
    if (superControlPost) {
      logger.debug(`Found super_control post: ${superControlPost.slug}`);
      return (
        <BlogList 
          posts={[superControlPost]} 
          rootIndex={superControlPost}
        />
      );
    }
  }
  
  // Find the post that matches the normalized slug
  let post = posts.find(p => {
    const normalizedPostSlug = normalizeSlug(p.slug);
    
    // Direct match
    if (normalizedPostSlug === normalizeSlug(adjustedSlugPath)) {
      logger.debug(`Found exact matching post: ${p.slug} for adjusted slug: ${adjustedSlugPath}`);
      return true;
    }
    
    // URL-friendly comparison (convert underscores to hyphens)
    const urlFriendlyPostSlug = normalizeForUrlComparison(p.slug);
    
    if (urlFriendlyPostSlug === urlFriendlySlugPath) {
      logger.debug(`Found URL-friendly matching post: ${p.slug} for adjusted slug: ${adjustedSlugPath}`);
      return true;
    }
    
    // Try case-insensitive matching
    const lowerPostSlug = normalizedPostSlug.toLowerCase();
    const lowerAdjustedSlug = normalizeSlug(adjustedSlugPath).toLowerCase();
    const caseInsensitiveMatch = lowerPostSlug === lowerAdjustedSlug;
    
    if (caseInsensitiveMatch) {
      logger.debug(`Found case-insensitive matching post: ${p.slug} for adjusted slug: ${adjustedSlugPath}`);
      return true;
    }
    
    // Try matching with the filename directly (for super_control.md vs super-control)
    const postFilename = p.slug.split('/').pop() || '';
    const slugFilename = adjustedSlugPath.split('/').pop() || '';
    
    if (normalizeForUrlComparison(postFilename) === normalizeForUrlComparison(slugFilename)) {
      logger.debug(`Found filename matching post: ${p.slug} for adjusted slug: ${adjustedSlugPath}`);
      return true;
    }
    
    return false;
  });
  
  // If we didn't find a post, try a more aggressive approach with underscores/hyphens
  if (!post) {
    // Try to find a post by replacing hyphens with underscores in the slug
    const slugWithUnderscores = normalizedSlugPath.replace(/-/g, '_');
    const adjustedSlugWithUnderscores = `${blogContentDir}/${blogPostsDir}/${slugWithUnderscores}`;
    
    logger.debug(`Trying with underscores: ${adjustedSlugWithUnderscores}`);
    
    post = posts.find(p => {
      const normalizedPostSlug = normalizeSlug(p.slug);
      return normalizedPostSlug === normalizeSlug(adjustedSlugWithUnderscores);
    });
    
    if (post) {
      logger.debug(`Found post with underscores: ${post.slug}`);
    }
  }
  
  // If we still didn't find a post, check if this is a directory path
  let directoryPosts: typeof posts = [];
  
  if (!post) {
    // Check if this is a directory path by looking for posts that start with this path
    directoryPosts = posts.filter(p => {
      const normalizedPostSlug = normalizeSlug(p.slug);
      const isInDirectory = normalizedPostSlug.startsWith(normalizeSlug(adjustedSlugPath) + '/');
      
      if (isInDirectory) {
        logger.debug(`Found directory post: ${p.slug} for adjusted slug: ${adjustedSlugPath}`);
      }
      
      return isInDirectory;
    });
  }
  
  logger.debug(`Found post: ${post ? post.slug : 'none'}`);
  logger.debug(`Found ${directoryPosts.length} directory posts`);
  
  // If we found a specific post, render it
  if (post) {
    logger.debug(`Found specific post: ${post.slug}, rendering it directly`);
    
    return (
      <BlogList 
        posts={posts} 
        rootIndex={post}
      />
    );
  }
  
  // If we found directory posts, render them
  if (directoryPosts.length > 0) {
    logger.debug(`Found ${directoryPosts.length} directory posts, rendering directory view`);
    
    // Try to find an index post for this directory
    const indexPost = posts.find(p => {
      const normalizedPostSlug = normalizeSlug(p.slug);
      return normalizedPostSlug === normalizeSlug(adjustedSlugPath) || 
             normalizedPostSlug === normalizeSlug(adjustedSlugPath + '/index');
    });
    
    return (
      <BlogList 
        posts={directoryPosts} 
        rootIndex={indexPost || null}
      />
    );
  }
  
  // If we didn't find anything, return 404
  return notFound();
} 
