import { notFound } from 'next/navigation';
import { getCachedSectionContent, getCachedSections, Post } from '@/lib/content';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import path from 'path';
import { getContentDirectory } from '@/lib/content/filesystem';
import { markdownToHtml } from '@/lib/content/markdown';
import SafeHTML from '@/components/SafeHTML';
import Image from 'next/image';
import Link from 'next/link';
import { isIndexSlug } from '@/lib/content/slugs';
import SafeImage from '@/components/SafeImage';
import ImageDebug from '@/components/ImageDebug';
import BlogList from '@/components/BlogList';

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Generate static params for all sections
export async function generateStaticParams() {
  const sections = await getCachedSections();
  
  return sections.map(section => ({
    section: section.id,
  }));
}

interface SectionPageProps {
  params: {
    section: string;
  };
}

// Default images for different content types
const DEFAULT_IMAGES = {
  post: '/images/default-post.jpg',
  collection: '/images/default-collection.jpg',
  section: {
    blog: '/images/default-blog.jpg',
    fiction: '/images/default-fiction.jpg',
    musings: '/images/default-musings.jpg',
    projects: '/images/default-projects.jpg',
    about: '/images/default-about.jpg',
  }
};

// Helper function to get image path
function getImagePath(imagePath: string | undefined, section: string, subfolder?: string): string {
  // console.log(`getImagePath called with imagePath: "${imagePath}", section: "${section}", subfolder: "${subfolder}"`);
  
  if (!imagePath) {
    console.log(`No image path provided for section ${section}, using default`);
    // Return default image based on section
    return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  }
  
  // If the image path is absolute (starts with /), use it as is
  if (imagePath.startsWith('/')) {
    console.log(`Using absolute path: ${imagePath}`);
    return imagePath;
  }
  
  // If the image path is relative, make it relative to the current folder
  if (imagePath.startsWith('./')) {
    // For paths like ./images/image.png, we need to make them relative to the current folder
    const imageName = imagePath.substring(2); // Remove './'
    
    // If we have a subfolder, include it in the path
    if (subfolder) {
      // Convert hyphens back to underscores for the file system path
      const folderName = subfolder.replace(/-/g, '_');
      
      // Make sure we don't duplicate the section name in the path
      if (folderName === section) {
        const resolvedPath = `/${section}/${imageName}`;
        // console.log(`Resolved relative path (./) for section: ${resolvedPath}`);
        return resolvedPath;
      }
      
      const resolvedPath = `/${section}/${folderName}/${imageName}`;
      // console.log(`Resolved relative path (./) with subfolder to: ${resolvedPath}`);
      return resolvedPath;
    }
    
    // Otherwise, just make it relative to the section
    const resolvedPath = `/${section}/${imageName}`;
    // console.log(`Resolved relative path (./) to: ${resolvedPath}`);
    return resolvedPath;
  }
  
  // Otherwise, assume it's relative to the section
  const resolvedPath = `/${section}/${imagePath}`;
  console.log(`Resolved standard path to: ${resolvedPath}`);
  return resolvedPath;
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = params;
  
  // Validate section - try both with and without .md extension
  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => 
    s.id === section || 
    s.id === `${section}.md` || 
    s.id.replace(/\.md$/, '') === section
  );
  
  if (!sectionInfo) {
    notFound();
  }
  
  // Get posts for this section
  const posts = await getCachedSectionContent(sectionInfo.id);
  
  // For top-level .md files, find the actual markdown content
  const isTopLevelMd = sectionInfo.id.endsWith('.md');
  if (isTopLevelMd) {
    // The slug will be just the base name without .md
    const baseSlug = sectionInfo.id.replace(/\.md$/, '');
    const post = posts.find(p => p.slug === baseSlug);
    
    if (post) {
      return (
        <div className="container mx-auto px-4 py-8">
          <div className="prose prose-lg max-w-none dark:prose-invert mx-auto bg-white dark:bg-gray-800 rounded-xl p-4 md:p-8 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-600 dark:prose-p:text-gray-300">
            <h1 className="text-3xl md:text-4xl font-bold mb-6 font-display">{post.metadata.title || sectionInfo.name}</h1>
            <SafeHTML html={post.html} className="text-left" />
          </div>
        </div>
      );
    }
  }
  
  // Find the index post for this section
  const indexPost = posts.find(post => post.isIndex && post.slug === section);
  
  // Filter out ALL index posts from the list of posts
  // Also filter out posts that have the same title as the section name (these are likely index files)
  const nonIndexPosts = posts.filter(post => {
    // Skip if this is an index file
    if (post.isIndex) {
      return false;
    }
    
    // Skip if this post has the same title as the section name (likely an index file)
    if (post.metadata.title === sectionInfo.name) {
      return false;
    }
    
    // Skip if this is the section slug (another way to identify the index file)
    if (post.slug === section) {
      return false;
    }
    
    return true;
  });
  
  // Read .pages configuration for this section
  const sectionPath = path.join(getContentDirectory(), section);
  const pagesConfig = await readPagesConfig(sectionPath);
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
  nonIndexPosts.forEach(post => {
    // Get the relative path from the section to the post
    const relativePath = post.slug.replace(`${section}/`, '');
    
    // If the relative path contains a slash, it's in a subfolder
    if (relativePath.includes('/')) {
      // Get the top-level folder name
      const folderName = relativePath.split('/')[0];
      const folderSlug = `${section}/${folderName}`;
      
      // Skip if this folder is the same as the section (prevents duplicate cards)
      if (folderName === section) {
        return;
      }
      
      if (!postsByFolder[folderSlug]) {
        postsByFolder[folderSlug] = [];
      }
      
      postsByFolder[folderSlug].push(post);
    } else {
      // It's a direct child post
      directChildPosts.push(post);
    }
  });
  
  // Find index posts for each folder
  const folderIndexPosts: Record<string, Post> = {};
  
  posts.filter(post => post.isIndex && post.slug !== section).forEach(indexPost => {
    const parentFolder = indexPost.slug.replace('/index', '');
    if (postsByFolder[parentFolder]) {
      folderIndexPosts[parentFolder] = indexPost;
    }
  });
  
  // Sort direct child posts based on .pages configuration
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  
  // Sort folders based on .pages configuration
  const folderSlugs = Object.keys(postsByFolder);
  const folderItems = folderSlugs.map(slug => ({
    slug: slug.split('/').pop() || '',
    fullSlug: slug,
    posts: postsByFolder[slug],
    indexPost: folderIndexPosts[slug] // This can be undefined if there's no index.md file
  }));
  
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  
  // Process excerpts to HTML
  for (const post of sortedDirectChildPosts) {
    if (!post.html && post.excerpt) {
      post.html = await markdownToHtml(post.excerpt, post.slug);
    }
  }
  
  // Process excerpts to HTML for folder items
  for (const item of sortedFolderItems) {
    if (item.indexPost?.excerpt) {
      item.indexPost.html = item.indexPost.html || await markdownToHtml(item.indexPost.excerpt, item.indexPost.slug);
    }
  }
  
  return (
    <div className="page-transition-container">
      {/* Header section with title and index content */}
      <div className="bg-white dark:bg-gray-800 py-8 mb-8 shadow-sm">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-4xl font-bold mb-4">{sectionInfo.name}</h1>
          
          {/* Only render the index content if it exists */}
          {indexPost && indexPost.html && (
            <div className="prose max-w-none dark:prose-invert mx-auto">
              <SafeHTML html={indexPost.html} />
            </div>
          )}
        </div>
      </div>
      
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Render folder collections FIRST */}
        {sortedFolderItems.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Collections</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {sortedFolderItems.map(item => {
                const folderName = item.slug;
                
                // Skip rendering if this folder is the same as the section
                if (folderName === section) {
                  return null;
                }
                
                // Use title from index post if available, otherwise generate from folder name
                const folderTitle = item.indexPost?.metadata.title || 
                                   folderName.charAt(0).toUpperCase() + folderName.slice(1).replace(/-/g, ' ');
                
                // Use the description from the index post if available, otherwise use the excerpt
                // If neither is available, leave it empty (the FolderCard will show post count)
                let folderExcerpt = '';
                if (item.indexPost?.metadata.description) {
                  folderExcerpt = item.indexPost.metadata.description;
                } else if (item.indexPost?.excerpt) {
                  // Strip HTML tags for safety
                  folderExcerpt = item.indexPost.excerpt.replace(/<[^>]*>/g, '');
                } else {
                  folderExcerpt = `${item.posts.length} ${item.posts.length === 1 ? 'post' : 'posts'}`;
                }
                
                // Get the image from the index post if available, otherwise use default
                const imagePath = item.indexPost?.metadata.image 
                  ? getImagePath(item.indexPost.metadata.image, section, item.slug !== section ? item.slug.replace(/-/g, '_') : undefined)
                  : DEFAULT_IMAGES.collection;
                
                return (
                  <FolderCard 
                    key={item.fullSlug} 
                    slug={item.fullSlug} 
                    title={folderTitle} 
                    excerpt={folderExcerpt}
                    postCount={item.posts.length}
                    imagePath={imagePath}
                  />
                );
              })}
            </div>
          </div>
        )}
        
        {/* Render direct child posts SECOND */}
        {sortedDirectChildPosts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Posts</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {sortedDirectChildPosts.map(post => (
                <PostCard 
                  key={post.slug} 
                  post={post} 
                  section={section}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PostCard({ post, section }: { post: any; section: string }) {
  // Extract the subfolder from the post slug
  const slug = post.slug.replace(`${section}/`, '');
  
  // Extract subfolder and convert hyphens to underscores for the file path
  let subfolder = slug.includes('/') ? slug.split('/')[0] : undefined;
  if (subfolder) {
    subfolder = subfolder.replace(/-/g, '_');
  }
  
  const imagePath = getImagePath(post.metadata.image, section, subfolder);
  
  // Remove section prefix from slug if it exists to avoid duplication
  const cleanSlug = post.slug.startsWith(`${section}/`) ? post.slug.substring(section.length + 1) : post.slug;
  
  return (
    <div className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
      <Link href={`/${section}/${cleanSlug}`} className="post-card w-full">
        <div className="post-card-image-container">
          <SafeImage 
            src={imagePath}
            alt={post.metadata.title || 'Post image'}
            width={300}
            height={200}
            className="post-card-image"
          />
        </div>
        <div className="post-card-content">
          <h3 className="post-card-title">{post.metadata.title}</h3>
          {post.metadata.date && (
            <p className="post-card-date">{formatDate(post.metadata.date)}</p>
          )}
          {post.metadata.description && (
            <p className="post-card-description">{post.metadata.description}</p>
          )}
        </div>
      </Link>
    </div>
  );
}

function FolderCard({ slug, title, excerpt, postCount, imagePath }: { 
  slug: string; 
  title: string; 
  excerpt: string;
  postCount: number;
  imagePath: string;
}) {
  // Keep the original slug format (with underscores) for the URL
  // This ensures we match the actual file name
  
  // Check if the excerpt already contains the post count
  const hasPostCountInExcerpt = excerpt.includes(`${postCount} ${postCount === 1 ? 'post' : 'posts'}`);
  
  return (
    <div className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
      <Link href={`/${slug}`} className="folder-card w-full">
        <div className="folder-card-image-container">
          <SafeImage 
            src={imagePath}
            alt={title || 'Collection image'}
            width={300}
            height={200}
            className="folder-card-image"
          />
        </div>
        <div className="folder-card-content">
          <h3 className="folder-card-title">{title}</h3>
          
          {!hasPostCountInExcerpt && (
            <p className="folder-card-count">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
          )}
          
          {excerpt && (
            <p className="folder-card-description">{excerpt}</p>
          )}
          
          <div className="folder-card-action">
            <span>Browse collection</span>
            <span className="folder-card-arrow">→</span>
          </div>
        </div>
      </Link>
    </div>
  );
}

// Helper function to format dates
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
} 