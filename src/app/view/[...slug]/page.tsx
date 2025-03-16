import { getBlogPosts, normalizeSlug } from '@/lib/getBlogPosts';
import { notFound } from 'next/navigation';
import { contentConfig } from '@/lib/urlUtils';

// Helper function to normalize slugs for URL comparison
function normalizeForUrlComparison(slug: string): string {
  return slug.toLowerCase().replace(/_/g, '-').replace(/\s+/g, '-');
}

export default async function ViewPage({ params }: { params: { slug: string[] } }) {
  console.log('View page params:', params.slug);
  
  const posts = await getBlogPosts();
  const { blogContentDir, blogPostsDir } = contentConfig;
  
  // Normalize the slug path to handle case sensitivity
  const normalizedSlugPath = params.slug.map(segment => normalizeSlug(segment)).join('/');
  console.log(`View page: normalized slug path: ${normalizedSlugPath}`);
  
  // Add the intermediate directory segment for content URLs
  const adjustedSlugPath = `${blogContentDir}/${blogPostsDir}/${normalizedSlugPath}`;
  console.log(`View page: adjusted slug path: ${adjustedSlugPath}`);
  
  // Also create a URL-friendly version of the path (with underscores converted to hyphens)
  const urlFriendlySlugPath = normalizeForUrlComparison(adjustedSlugPath);
  console.log(`View page: URL-friendly slug path: ${urlFriendlySlugPath}`);
  
  // Special case for super-control
  if (normalizedSlugPath === 'fiction/super-control') {
    console.log('Special case for super-control');
    const superControlPost = posts.find(p => p.slug === 'blog/posts/fiction/super_control');
    if (superControlPost) {
      console.log(`Found super_control post: ${superControlPost.slug}`);
      return (
        <div className="max-w-4xl mx-auto p-8">
          <h1 className="text-3xl font-bold mb-6">{superControlPost.title}</h1>
          <div className="prose prose-lg" dangerouslySetInnerHTML={{ __html: superControlPost.htmlContent }} />
        </div>
      );
    }
  }
  
  // Try to find the post with underscores instead of hyphens
  const slugWithUnderscores = normalizedSlugPath.replace(/-/g, '_');
  const adjustedSlugWithUnderscores = `${blogContentDir}/${blogPostsDir}/${slugWithUnderscores}`;
  console.log(`Trying with underscores: ${adjustedSlugWithUnderscores}`);
  
  // Find the post that matches the slug
  let post = posts.find(p => {
    // Try exact match
    if (normalizeSlug(p.slug) === normalizeSlug(adjustedSlugPath)) {
      console.log(`Found exact match: ${p.slug}`);
      return true;
    }
    
    // Try with underscores
    if (normalizeSlug(p.slug) === normalizeSlug(adjustedSlugWithUnderscores)) {
      console.log(`Found match with underscores: ${p.slug}`);
      return true;
    }
    
    // Try URL-friendly comparison
    const urlFriendlyPostSlug = normalizeForUrlComparison(p.slug);
    if (urlFriendlyPostSlug === urlFriendlySlugPath) {
      console.log(`Found URL-friendly match: ${p.slug}`);
      return true;
    }
    
    return false;
  });
  
  if (!post) {
    console.error(`No post found for slug: ${normalizedSlugPath}`);
    return notFound();
  }
  
  console.log(`Rendering post: ${post.slug}`);
  
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">{post.title}</h1>
      <div className="prose prose-lg" dangerouslySetInnerHTML={{ __html: post.htmlContent }} />
    </div>
  );
} 