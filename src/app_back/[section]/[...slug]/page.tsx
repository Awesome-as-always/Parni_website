import { getBlogPosts, BlogPostProps } from '@/lib/getBlogPosts';
import { getSections } from '@/lib/getSections';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import BlogPost from '@/components/BlogPost';
import BlogList from '@/components/BlogList';
import { logger } from '@/lib/logger';

// Cache the getBlogPosts function to avoid redundant filesystem reads
const getCachedBlogPosts = cache(async (section: string) => {
  return await getBlogPosts(section);
});

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Generate static params for all posts and folders
export async function generateStaticParams() {
  const sections = await getSections();
  const params = [];
  
  for (const section of sections) {
    // Get posts for this section
    const posts = await getCachedBlogPosts(section.id);
    
    // Create params for each post
    for (const post of posts) {
      // Skip the root index post
      if (post.slug === section.id) continue;
      
      // Extract the slug parts after the section
      const slugParts = post.slug.split('/');
      if (slugParts[0] === section.id && slugParts.length > 1) {
        // Remove the section part
        slugParts.shift();
        
        params.push({
          section: section.id,
          slug: slugParts
        });
        
        // Also generate params for each folder in the path
        if (slugParts.length > 1) {
          for (let i = 1; i < slugParts.length; i++) {
            const folderPath = slugParts.slice(0, i);
            // Check if we already have this path
            const existingPath = params.find(p => 
              p.section === section.id && 
              p.slug.length === folderPath.length &&
              p.slug.every((s, idx) => s === folderPath[idx])
            );
            
            if (!existingPath) {
              params.push({
                section: section.id,
                slug: folderPath
              });
            }
          }
        }
      }
    }
  }
  
  return params;
}

export default async function SectionSlugPage({
  params
}: {
  params: { section: string; slug: string[] }
}) {
  const { section, slug } = params;
  
  logger.debug(`Rendering page for section: ${section}, slug: ${slug.join('/')}`);
  
  // Validate section
  const sections = await getSections();
  const sectionInfo = sections.find(s => s.id === section);
  if (!sectionInfo) {
    logger.error(`Section not found: ${section}`);
    notFound();
  }
  
  // Get posts for this section
  const posts = await getCachedBlogPosts(section);
  logger.debug(`Found ${posts.length} posts in section ${section}`);
  
  // CRITICAL FIX: Handle case sensitivity and spaces in URLs
  // This is essential for paths like "The Future" vs "the-future"
  
  // First, normalize the requested slug for comparison
  // Convert to lowercase and replace hyphens with spaces
  const normalizedRequestedSlug = slug.map(s => 
    s.toLowerCase().replace(/-/g, ' ')
  );
  
  // Get all possible directory paths from the filesystem
  const allPossiblePaths = new Set<string>();
  
  posts.forEach(post => {
    const pathSegments = post.slug.split('/');
    if (pathSegments.length > 1 && pathSegments[0] === section) {
      // Add each path segment to our set
      for (let i = 1; i < pathSegments.length; i++) {
        const path = pathSegments.slice(1, i + 1).join('/');
        allPossiblePaths.add(path);
      }
    }
  });
  
  logger.debug(`All possible paths: ${Array.from(allPossiblePaths).join(', ')}`);
  
  // Find the actual path that matches our normalized requested slug
  let actualPath = '';
  
  for (const path of allPossiblePaths) {
    // Normalize this path for comparison
    const normalizedPath = path.split('/').map(s => 
      s.toLowerCase().replace(/ /g, ' ')
    );
    
    // Check if the normalized paths match
    if (normalizedPath.length === normalizedRequestedSlug.length &&
        normalizedPath.every((segment, i) => segment === normalizedRequestedSlug[i])) {
      actualPath = path;
      break;
    }
  }
  
  logger.debug(`Matched actual path: ${actualPath}`);
  
  // If we found a matching path, use it instead of the original slug
  const folderPath = actualPath || slug.join('/');
  
  // First, try to find a direct match for this post
  const directSlug = `${section}/${folderPath}`;
  const normalizedSlug = `${section}/${slug.map(s => s.replace(/-/g, '_')).join('/')}`;
  
  // Try to find a direct match for the post
  let post = posts.find(p => 
    p.slug === directSlug || 
    p.slug === normalizedSlug
  );
  
  // If we found a direct match, render it as a post
  if (post) {
    logger.debug(`Found direct match for post: ${post.slug}`);
    
    // Find related posts based on tags
    let relatedPosts: BlogPostProps[] = [];
    
    if (post.tags && post.tags.length > 0) {
      // Get posts that share at least one tag with the current post
      relatedPosts = posts
        .filter(p => 
          p.slug !== post!.slug && 
          p.slug !== section && // Exclude the section index
          p.tags && 
          p.tags.some(tag => post!.tags?.includes(tag))
        )
        .slice(0, 4); // Limit to 4 related posts
    }
    
    // If we don't have enough related posts by tags, add some from the same section
    if (relatedPosts.length < 4) {
      const additionalPosts = posts
        .filter(p => 
          p.slug !== post!.slug && 
          p.slug !== section && // Exclude the section index
          !relatedPosts.some(rp => rp.slug === p.slug) // Exclude posts already in relatedPosts
        )
        .slice(0, 4 - relatedPosts.length);
      
      relatedPosts = [...relatedPosts, ...additionalPosts];
    }
    
    return <BlogPost post={post} relatedPosts={relatedPosts} />;
  }
  
  // Handle special case for index files
  if (slug.length > 0 && slug[slug.length - 1] === 'index') {
    // If the URL ends with /index, we should look for the parent path
    const parentSlug = `${section}/${slug.slice(0, -1).join('/')}`;
    const normalizedParentSlug = `${section}/${slug.slice(0, -1).map(s => s.replace(/-/g, '_')).join('/')}`;
    
    logger.debug(`Looking for parent slug: ${parentSlug} or ${normalizedParentSlug}`);
    
    post = posts.find(p => p.slug === parentSlug || p.slug === normalizedParentSlug);
    if (post) {
      logger.debug(`Found parent post with slug: ${post.slug}`);
      // Found the parent post, use it
      const relatedPosts = posts
        .filter(p => 
          p.slug !== post!.slug && 
          p.slug !== section
        )
        .slice(0, 4);
      
      return <BlogPost post={post} relatedPosts={relatedPosts} />;
    }
  }
  
  // CRITICAL FIX: Try all possible variations of the folder path
  // This is essential for paths like "The Future" vs "the-future"
  const possibleFolderPaths = [
    folderPath,
    folderPath.replace(/-/g, ' '),  // Replace hyphens with spaces
    folderPath.replace(/-/g, '_'),  // Replace hyphens with underscores
    folderPath.replace(/ /g, '-'),  // Replace spaces with hyphens
    folderPath.replace(/ /g, '_'),  // Replace spaces with underscores
    folderPath.replace(/_/g, '-'),  // Replace underscores with hyphens
    folderPath.replace(/_/g, ' '),  // Replace underscores with spaces
  ];
  
  // Try to find an index post for this folder using all possible variations
  let folderIndex: BlogPostProps | null = null;
  let matchedFolderPath = '';
  
  for (const path of possibleFolderPaths) {
    const folderSlug = `${section}/${path}`;
    const indexSlug = `${folderSlug}/index`;
    
    logger.debug(`Trying folder path: ${folderSlug}`);
    
    // Look for an exact match or an index file
    const match = posts.find(post => 
      post.slug === folderSlug || 
      post.slug === indexSlug
    );
    
    if (match) {
      folderIndex = match;
      matchedFolderPath = path;
      logger.debug(`Found matching folder: ${match.slug}`);
      break;
    }
  }
  
  // If we found a folder index, find all posts in this folder
  if (folderIndex) {
    // Find all posts that belong to this folder
    const folderPosts = posts.filter(post => {
      // Skip the index itself
      if (post.slug === folderIndex?.slug) return false;
      
      // Skip draft posts
      if (post.draft) return false;
      
      // Include all posts that start with this folder's path
      const folderSlug = `${section}/${matchedFolderPath}`;
      return post.slug.startsWith(`${folderSlug}/`);
    });
    
    logger.debug(`Found ${folderPosts.length} posts in folder: ${matchedFolderPath}`);
    
    // Ensure the folder index has all its child posts
    if (folderPosts.length > 0 && (!folderIndex.childPosts || folderIndex.childPosts.length === 0)) {
      folderIndex.childPosts = folderPosts;
      folderIndex.childSlugs = folderPosts.map(p => p.slug);
      folderIndex.displayStyle = 'collection';
      
      logger.debug(`Added ${folderPosts.length} child posts to folder index: ${folderIndex.slug}`);
    }
    
    // Return the folder view with all relevant posts
    return <BlogList posts={posts} rootIndex={folderIndex} />;
  }
  
  // If we still haven't found a match, check if this is a folder path by looking for posts within this path
  const normalizedFolderPath = slug.map(s => s.replace(/-/g, '_')).join('/');
  const hyphenatedFolderPath = slug.map(s => s.replace(/_/g, '-')).join('/');
  
  // Check if we have any posts in this folder
  const folderPosts = posts.filter(post => {
    const pathSegments = post.slug.split('/');
    if (pathSegments.length <= slug.length + 1) return false;
    
    const postFolderPath = pathSegments.slice(1, slug.length + 1).join('/');
    return postFolderPath === folderPath || 
           postFolderPath === normalizedFolderPath || 
           postFolderPath === hyphenatedFolderPath;
  });
  
  // Try to find an index post for this folder
  const folderSlug = `${section}/${folderPath}`;
  const normalizedFolderSlug = `${section}/${normalizedFolderPath}`;
  const hyphenatedFolderSlug = `${section}/${hyphenatedFolderPath}`;
  
  // Look for index post with various slug formats
  folderIndex = posts.find(post => 
    post.slug === folderSlug || 
    post.slug === `${folderSlug}/index` ||
    post.slug === normalizedFolderSlug ||
    post.slug === `${normalizedFolderSlug}/index` ||
    post.slug === hyphenatedFolderSlug ||
    post.slug === `${hyphenatedFolderSlug}/index`
  ) || null;
  
  // FUNDAMENTAL FIX: Properly identify all posts that belong to this folder
  // This is the key issue - we need to find ALL posts that belong to this folder,
  // not just direct children but also posts in subdirectories
  const allFolderPosts = posts.filter(post => {
    // Skip the index post itself
    if (post.slug === folderSlug || 
        post.slug === `${folderSlug}/index` ||
        post.slug === normalizedFolderSlug ||
        post.slug === `${normalizedFolderSlug}/index` ||
        post.slug === hyphenatedFolderSlug ||
        post.slug === `${hyphenatedFolderSlug}/index`) {
      return false;
    }
    
    // Include all posts that start with this folder's path
    return post.slug.startsWith(`${folderSlug}/`) || 
           post.slug.startsWith(`${normalizedFolderSlug}/`) ||
           post.slug.startsWith(`${hyphenatedFolderSlug}/`);
  });
  
  logger.debug(`FUNDAMENTAL FIX: Found ${allFolderPosts.length} total posts for folder: ${folderPath}`);
  
  // If we have posts in this folder or an index post, treat it as a folder
  if (folderPosts.length > 0 || allFolderPosts.length > 0 || folderIndex) {
    logger.debug(`Treating as folder: ${folderPath} with ${allFolderPosts.length} total posts`);
    
    // If no index post exists, create a virtual one
    if (!folderIndex) {
      logger.debug(`No index post found for folder: ${folderPath}, creating virtual index`);
      
      // Format the folder title properly (use the last segment of the path)
      const lastSegment = slug[slug.length - 1];
      const folderTitle = lastSegment
        .replace(/-/g, ' ')
        .replace(/_/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      
      // Create a virtual index post with ALL folder posts, not just direct children
      folderIndex = {
        slug: folderSlug,
        title: folderTitle,
        date: new Date().toISOString(),
        content: `# ${folderTitle}\n\nPosts about ${folderTitle.toLowerCase()}`,
        htmlContent: `<h1>${folderTitle}</h1><p>Posts about ${folderTitle.toLowerCase()}</p>`,
        excerpt: `Posts about ${folderTitle.toLowerCase()}`,
        description: `${folderTitle} posts`,
        categories: [],
        bullets: [],
        draft: false,
        path: [section, ...slug],
        childPosts: allFolderPosts, // Use ALL folder posts, not just direct children
        childSlugs: allFolderPosts.map(p => p.slug),
        displayStyle: 'collection', // Mark as collection to ensure proper rendering
        hierarchicalSlug: folderSlug,
        isIndexFile: true,
        hide: undefined,
        show_bullets: undefined,
        key_points: undefined,
        shareBlurbs: undefined
      };
    } else {
      // CRITICAL: If we found an index post, ensure it has all child posts associated with it
      if (!folderIndex.childPosts || folderIndex.childPosts.length === 0) {
        folderIndex.childPosts = allFolderPosts;
        folderIndex.childSlugs = allFolderPosts.map(p => p.slug);
        folderIndex.displayStyle = 'collection';
        logger.debug(`FUNDAMENTAL FIX: Added ${allFolderPosts.length} child posts to existing index: ${folderIndex.slug}`);
      } else if (folderIndex.childPosts.length < allFolderPosts.length) {
        // If the index has some child posts but not all, add the missing ones
        const existingSlugs = new Set(folderIndex.childSlugs);
        const missingPosts = allFolderPosts.filter(p => !existingSlugs.has(p.slug));
        
        if (missingPosts.length > 0) {
          folderIndex.childPosts = [...folderIndex.childPosts, ...missingPosts];
          folderIndex.childSlugs = [...folderIndex.childSlugs, ...missingPosts.map(p => p.slug)];
          logger.debug(`FUNDAMENTAL FIX: Added ${missingPosts.length} missing child posts to index: ${folderIndex.slug}`);
        }
      }
    }
    
    // CRITICAL: Filter the posts array to only include posts that are relevant to this folder
    // This ensures the BlogList component has the correct context
    const relevantPosts = posts.filter(post => {
      // Include the index post
      if (post.slug === folderIndex?.slug) return true;
      
      // Include all posts that are in this folder or its subdirectories
      return post.slug.startsWith(`${folderSlug}/`) || 
             post.slug.startsWith(`${normalizedFolderSlug}/`) ||
             post.slug.startsWith(`${hyphenatedFolderSlug}/`);
    });
    
    logger.debug(`FUNDAMENTAL FIX: Passing ${relevantPosts.length} relevant posts to BlogList for folder: ${folderPath}`);
    
    return <BlogList posts={relevantPosts} rootIndex={folderIndex} />;
  }
  
  // If we haven't found a direct match or folder, try all possible slug variations
  const possibleSlugs = [
    // Standard slug
    directSlug,
    
    // If the URL doesn't end with index but might be a directory
    slug[slug.length - 1] !== 'index' ? `${section}/${slug.join('/')}/index` : null,
    
    // For nested directories with underscores that were converted to hyphens
    // Try replacing hyphens with underscores in the last segment
    slug.length > 0 ? 
      `${section}/${slug.slice(0, -1).join('/')}/${slug[slug.length - 1].replace(/-/g, '_')}` : 
      null,
      
    // Try replacing all hyphens with underscores in all segments
    normalizedSlug,
    
    // Try with both underscores and /index
    `${section}/${slug.map(s => s.replace(/-/g, '_')).join('/')}/index`,
    
    // Try with mixed underscores and hyphens for each segment
    ...slug.map((_, i) => {
      const mixedSlug = [...slug];
      mixedSlug[i] = mixedSlug[i].replace(/-/g, '_');
      return `${section}/${mixedSlug.join('/')}`;
    }),
    
    // Try with mixed underscores and hyphens for each segment with /index
    ...slug.map((_, i) => {
      const mixedSlug = [...slug];
      mixedSlug[i] = mixedSlug[i].replace(/-/g, '_');
      return `${section}/${mixedSlug.join('/')}/index`;
    })
  ].filter(Boolean) as string[];
  
  logger.debug(`Trying possible slugs: ${possibleSlugs.join(', ')}`);
  logger.debug(`Available posts: ${posts.map(p => p.slug).join(', ')}`);
  
  // Find the post using any of the possible slugs
  for (const trySlug of possibleSlugs) {
    post = posts.find(p => p.slug === trySlug);
    if (post) {
      logger.debug(`Found post with slug: ${trySlug}`);
      break;
    }
  }
  
  if (!post) {
    logger.error(`Post not found for any of these slugs: ${possibleSlugs.join(', ')}`);
    notFound();
  }
  
  // Find related posts based on tags
  let relatedPosts: BlogPostProps[] = [];
  
  if (post.tags && post.tags.length > 0) {
    // Get posts that share at least one tag with the current post
    relatedPosts = posts
      .filter(p => 
        p.slug !== post!.slug && 
        p.slug !== section && // Exclude the section index
        p.tags && 
        p.tags.some(tag => post!.tags?.includes(tag))
      )
      .slice(0, 4); // Limit to 4 related posts
  }
  
  // If we don't have enough related posts by tags, add some from the same section
  if (relatedPosts.length < 4) {
    const additionalPosts = posts
      .filter(p => 
        p.slug !== post!.slug && 
        p.slug !== section && // Exclude the section index
        !relatedPosts.some(rp => rp.slug === p.slug) // Exclude posts already in relatedPosts
      )
      .slice(0, 4 - relatedPosts.length);
    
    relatedPosts = [...relatedPosts, ...additionalPosts];
  }
  
  return <BlogPost post={post} relatedPosts={relatedPosts} />;
} 