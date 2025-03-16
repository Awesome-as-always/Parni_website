import { getSections, type Section } from '@/lib/getSections';
import { getBlogPosts } from '@/lib/getBlogPosts';
import { getAllSectionPosts } from '@/lib/getAllSectionPosts';
import BlogList from '@/components/BlogList';
import ChronologicalPostList from '@/components/ChronologicalPostList';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { logger } from '@/lib/logger';

// Cache getBlogPosts to avoid redundant filesystem reads
const getCachedBlogPosts = cache(async (section: string) => {
  return await getBlogPosts(section);
});

// Cache getAllSectionPosts to avoid redundant filesystem reads
const getCachedAllSectionPosts = cache(async (excludeSections: string[] = []) => {
  return await getAllSectionPosts(excludeSections);
});

// Set revalidation period for static rendering
export const revalidate = 3600; // 1 hour

// Generate static parameters for all sections
export async function generateStaticParams() {
  const sections = await getSections();
  return sections.map(section => ({ section: section.id }));
}

export default async function SectionPage({ params }: { params: { section: string } }) {
  // Validate section
  const sections = await getSections();
  const sectionInfo = sections.find(s => s.id === params.section);
  if (!sectionInfo) {
    notFound();
  }

  // Special handling for blog section - show posts from all other sections
  if (params.section === 'blog') {
    logger.debug('Rendering blog section with posts from all other sections');
    
    // Get the blog section's root index post
    const blogPosts = await getCachedBlogPosts('blog');
    const rootIndex = blogPosts.find(post => post.slug === 'blog');
    
    if (!rootIndex) {
      notFound();
    }
    
    // Get posts from all sections except blog
    const allSectionPosts = await getCachedAllSectionPosts(['blog']);
    
    // Render with chronological post list component
    return <ChronologicalPostList posts={allSectionPosts} rootIndex={rootIndex} />;
  }
  
  // Standard handling for other sections
  const posts = await getCachedBlogPosts(params.section);
  
  // Find the root index post for this section
  const rootIndex = posts.find(post => post.slug === params.section);
  
  if (!rootIndex) {
    notFound();
  }

  return <BlogList posts={posts} rootIndex={rootIndex} />;
} 