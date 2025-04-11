import { Post } from '@/lib/content';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import path from 'path';
import { getContentDirectory } from '@/lib/content/filesystem';
import { logger } from '../logger';

// Type definition for a folder item in the grid
type FolderItem = {
  slug: string; // Folder name only
  fullSlug: string; // Full path slug to folder (e.g., section/folder)
  posts: Post[]; // Non-index posts directly inside the folder
  indexPost?: Post; // The index post of the folder itself, if it exists
};

// Combined type for items that can be in the grid (either a folder or a direct post)
export type CombinedItem = FolderItem | Post;

/**
 * Processes a list of posts for a given scope (section or subdirectory)
 * and prepares them for display in a CardGrid component.
 * Filters out the main index post, groups other posts by immediate subfolder,
 * finds index posts for those subfolders, and sorts all items based on .pages config.
 *
 * @param allPostsInScope - All posts relevant to the current view (e.g., all posts in a section, or all direct children of an index post).
 * @param scopeSlug - The base slug for the current scope (e.g., 'docs', or 'docs/subfolder'). Used for path calculations and finding .pages.
 * @param isTopLevelSection - True if processing for a main section page ([section]/page.tsx), false if for a subdirectory index page ([...slug]/page.tsx).
 * @returns An array of CombinedItem sorted and ready for CardGrid.
 */
export async function prepareGridItems(
  allPostsInScope: Post[],
  scopeSlug: string,
): Promise<CombinedItem[]> {
  // Normalize scopeSlug by removing trailing slash if present
  const cleanScopeSlug = scopeSlug.endsWith('/') ? scopeSlug.slice(0, -1) : scopeSlug;

  // 1. Filter out the main index post for the current scope
  const nonIndexPostsAndFolderIndices = allPostsInScope.filter(post => {
    if (!post.isIndex) return true;
    return post.slug !== cleanScopeSlug && post.slug !== `${cleanScopeSlug}/index`;
  });

  // 2. Group posts by immediate subfolder & identify direct children
  const postsByFolder: Record<string, Post[]> = {}; 
  const directChildPosts: Post[] = []; 

  nonIndexPostsAndFolderIndices.forEach(post => {
    if (post.isIndex) return; // Still skip index posts in this initial grouping pass
    // Calculate path relative to the current scopeSlug
    const relativePath = post.slug.startsWith(`${cleanScopeSlug}/`)
                         ? post.slug.substring(cleanScopeSlug.length + 1)
                         : '';
    if (!relativePath) { return; }
    const pathSegments = relativePath.split('/');

    if (pathSegments.length > 1 && !pathSegments[0].endsWith('.md') && !pathSegments[0].endsWith('.mdx')) {
        const folderName = pathSegments[0];
        const folderSlug = `${cleanScopeSlug}/${folderName}`;
        if (!postsByFolder[folderSlug]) { postsByFolder[folderSlug] = []; }
        postsByFolder[folderSlug].push(post);
    } else if (pathSegments.length === 1 && !post.isIndex) {
         directChildPosts.push(post);
    }
  });

  // 3. Find index posts for all relevant subfolders
  const folderIndexPosts: Record<string, Post> = {}; 
  const indexOnlyFolders: Record<string, Post> = {}; // Track folders ONLY containing an index

  nonIndexPostsAndFolderIndices
    .filter(post => post.isIndex) 
    .forEach(indexPost => {
      const parentFolderSlug = indexPost.slug.replace(/\/index$/, '');
      // Check if the parent folder is an immediate subdirectory of the current scope
      if (parentFolderSlug.startsWith(`${cleanScopeSlug}/`) && parentFolderSlug.split('/').length === cleanScopeSlug.split('/').length + 1) {
        // It's an index for an immediate subfolder
        folderIndexPosts[parentFolderSlug] = indexPost;
        // If this folder wasn't found in step 2 (no non-index posts), track it separately
        if (postsByFolder[parentFolderSlug] === undefined) {
          indexOnlyFolders[parentFolderSlug] = indexPost;
        }
      }
  });

  // 4. Sort direct children and folder items based on .pages config
  const scopePath = path.join(getContentDirectory(), cleanScopeSlug);
  const pagesConfig = await readPagesConfig(scopePath);
  // Ensure directChildPosts are actually being sorted and included
  logger.debug(`Direct child posts before sort for ${scopeSlug}: ${directChildPosts.map(p => p.slug).join(', ')}`);
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  logger.debug(`Direct child posts after sort for ${scopeSlug}: ${sortedDirectChildPosts.map(p => p.slug).join(', ')}`);

  // 5. Prepare folder items structure, including index-only folders
  let folderItems: FolderItem[] = Object.keys(postsByFolder).map(folderSlug => ({
    slug: folderSlug.split('/').pop() || '',
    fullSlug: folderSlug,
    posts: postsByFolder[folderSlug], // Non-index posts (could be empty array)
    indexPost: folderIndexPosts[folderSlug] // Corresponding index post (if found)
  }));

  // Add items for folders that only had an index post
  Object.keys(indexOnlyFolders).forEach(folderSlug => {
     folderItems.push({
        slug: folderSlug.split('/').pop() || '',
        fullSlug: folderSlug,
        posts: [], // No non-index posts in this folder
        indexPost: indexOnlyFolders[folderSlug] // The index post itself
     });
  });

  // 6. Sort the combined folder items
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);

  // 7. Combine sorted folders and sorted direct posts
  logger.debug(`Final combined items for ${scopeSlug}: Folders: ${sortedFolderItems.map(f => f.fullSlug).join(', ')}, Posts: ${sortedDirectChildPosts.map(p => p.slug).join(', ')}`);
  const allItems: CombinedItem[] = [...sortedFolderItems, ...sortedDirectChildPosts];

  return allItems;
} 