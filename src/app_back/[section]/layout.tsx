import { getBlogPosts, DocTree, BlogPostProps } from '@/lib/getBlogPosts';
import BlogNav from '@/components/BlogNav';
import { cache } from 'react';
import { getSections, Section } from '@/lib/getSections';
import { notFound } from 'next/navigation';
import { logger } from '@/lib/logger';

// Cache the getBlogPosts function to avoid redundant filesystem reads
const getCachedBlogPosts = cache(getBlogPosts);

// Inline implementation of buildDocTree to avoid import issues
function buildDocTree(posts: BlogPostProps[]): DocTree {
  const tree: DocTree = {};

  // First pass: add all posts to the tree
  for (const post of posts) {
    const pathParts = post.slug.split('/');
    let currentLevel = tree;

    // Navigate through the path parts
    for (let i = 0; i < pathParts.length; i++) {
      const part = pathParts[i];
      
      // Skip empty parts
      if (!part) continue;
      
      // Create the node if it doesn't exist
      if (!currentLevel[part]) {
        currentLevel[part] = { children: {} };
      }
      
      // If this is the last part, add the post
      if (i === pathParts.length - 1) {
        currentLevel[part].post = post;
      }
      
      // Move to the next level
      currentLevel = currentLevel[part].children;
    }
  }

  return tree;
}

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

export default async function SectionLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { section: string; slug?: string[] };
}) {
  const { section } = params;
  
  // Validate section
  const sections = await getSections();
  const sectionInfo = sections.find(s => s.id === section);
  if (!sectionInfo) {
    logger.error(`Section not found: ${section}`);
    notFound();
  }
  
  // Get all posts
  const allPosts = await getCachedBlogPosts();
  
  // Filter posts for this section based on its structure
  let sectionPosts;
  if (sectionInfo.structure === 'posts') {
    // For 'posts' structure, posts should start with section/
    sectionPosts = allPosts.filter(post => 
      post.slug.startsWith(`${section}/`) || 
      post.slug === `${section}/index` || 
      post.slug === section
    );
  } else {
    // For 'direct' structure, posts should just start with section/
    sectionPosts = allPosts.filter(post => 
      post.slug.startsWith(`${section}/`) || 
      post.slug === section
    );
  }
  
  // Build tree for this section only
  const tree = buildDocTree(sectionPosts);
  
  // Don't show sidebar on main section page
  const isMainPage = !params.slug || params.slug.length === 0;
  
  // Check if the current page has a 'hide' property with 'navigation' in it
  const currentSlug = params.slug ? `${section}/${params.slug.join('/')}` : section;
  
  // Try to find the current post with multiple possible slug formats
  const currentPost = sectionPosts.find(post => 
    post.slug === currentSlug || 
    post.slug === `${currentSlug}/index` ||
    post.slug === currentSlug.replace(/-/g, '_') ||
    post.slug === `${currentSlug.replace(/-/g, '_')}/index`
  );
  
  // Also check if the section's root index has hide: navigation
  const sectionRootPost = sectionPosts.find(post => 
    post.slug === section || 
    post.slug === `${section}/index`
  );
  
  // Check if the parent folder's index has hide: navigation
  let parentFolderPost = null;
  if (params.slug && params.slug.length > 0) {
    const parentSlug = `${section}/${params.slug.slice(0, -1).join('/')}`;
    parentFolderPost = sectionPosts.find(post => 
      post.slug === parentSlug || 
      post.slug === `${parentSlug}/index` ||
      post.slug === parentSlug.replace(/-/g, '_') ||
      post.slug === `${parentSlug.replace(/-/g, '_')}/index`
    );
  }
  
  // IMPORTANT: Check if any post in the hierarchy has hide: navigation
  const hasHideNavigation = (post: BlogPostProps | null | undefined): boolean => {
    if (!post) return false;
    return Boolean(post.hide && Array.isArray(post.hide) && post.hide.includes('navigation'));
  };
  
  // Check if navigation should be hidden based on any post in the hierarchy
  const hideNavigation = 
    isMainPage || 
    section === 'about' || 
    hasHideNavigation(currentPost) || 
    hasHideNavigation(sectionRootPost) || 
    hasHideNavigation(parentFolderPost);
  
  // Special case for specific sections that should always hide navigation
  const alwaysHideNavSections = ['projects/developing'];
  const shouldAlwaysHideNav = alwaysHideNavSections.some(s => 
    currentSlug === s || currentSlug.startsWith(`${s}/`)
  );
  
  // Final decision on whether to hide navigation
  const shouldHideNavigation = hideNavigation || shouldAlwaysHideNav;
  
  // Debug logging
  logger.debug(`Navigation check for ${currentSlug}:`, {
    hideNavigation,
    shouldAlwaysHideNav,
    shouldHideNavigation,
    currentPostHide: currentPost?.hide,
    sectionRootPostHide: sectionRootPost?.hide
  });
  
  // If navigation should be hidden, return a layout without the sidebar
  if (shouldHideNavigation) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
        <main className="flex-1 px-0">
          {children}
        </main>
      </div>
    );
  }
  
  // Otherwise, return the normal layout with sidebar
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-900">
      <BlogNav tree={tree} currentSlug={params.slug?.join('/')} />
      <main className={`flex-1 ${isMainPage ? 'px-0' : 'px-4 md:px-0'}`}>
        {children}
      </main>
    </div>
  );
} 