import { notFound, redirect } from 'next/navigation';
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
import ErrorBoundary from '@/components/ErrorBoundary';
import SocialShare from '@/components/SocialShare';
import SearchUI from '@/components/SearchUI';
import PostCard from '@/components/PostCard';
import type { Metadata, ResolvingMetadata } from 'next';
import blogConfig from '@/lib/content/blog-config';
import { logger } from '@/lib/logger';
import { loadConfig } from '@/lib/content/resolver';

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Generate static params for all sections
export async function generateStaticParams() {
  const sections = await getCachedSections();
  
  return sections.map(section => ({
    section: section.id,
  }));
}

// Generate metadata for section pages
export async function generateMetadata(
  context: { params: { section: string } },
  parent: ResolvingMetadata
): Promise<Metadata> {
  // Properly resolve the entire params object first
  const params = await Promise.resolve(context.params);
  const section = params.section;
  
  // Try to get the section information
  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => s.id === section);
  
  if (!sectionInfo) {
    return {
      title: 'Section Not Found',
      description: 'The requested section could not be found.',
    };
  }
  
  // Get the section content
  const contentResult = await getCachedSectionContent(section);
  const rootPost = contentResult.find(post => post.slug === section || post.slug === `${section}/index`);
  
  // Load site configuration
  const config = loadConfig();
  const { site } = config;
  
  // Use the appropriate image
  let imagePath = DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.section.blog;
  
  // If we have a root post with an image, use that instead
  if (rootPost && rootPost.metadata.image) {
    imagePath = rootPost.metadata.image.startsWith('/') 
      ? rootPost.metadata.image 
      : `/${section}/${rootPost.metadata.image}`;
  }
  
  // Get the absolute URL for images
  const parentMetadata = await parent;
  const metadataBase = parentMetadata.metadataBase || new URL(site.url);
  const absoluteImageUrl = imagePath.startsWith('http') 
    ? imagePath 
    : new URL(imagePath, metadataBase).toString();
  
  // Use section name or capitalize the section ID
  const sectionTitle = sectionInfo.name || section.charAt(0).toUpperCase() + section.slice(1);
  
  // Use root post description or a default
  const description = rootPost?.metadata.description || 
                     rootPost?.excerpt || 
                     `Explore ${sectionTitle} content by ${site.title}`;
  
  return {
    title: sectionTitle,
    description: `Explore ${sectionTitle} content by ${site.title}`,
    openGraph: {
      title: sectionTitle,
      description: `Explore ${sectionTitle} content by ${site.title}`,
      url: `/${section}`,
      siteName: site.title,
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: sectionTitle,
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: sectionTitle,
      description: description,
      images: [absoluteImageUrl],
      creator: site.social.twitter.handle,
    },
  };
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

// Add type definitions at the top of the file
type FolderItem = {
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
};

type CombinedItem = FolderItem | Post;

// Helper function to get image path
function getImagePath(imagePath: string | undefined, section: string, subfolder?: string): string {
  // logger.debug(`getImagePath called with imagePath: "${imagePath}", section: "${section}", subfolder: "${subfolder}"`);
  
  if (!imagePath) {
    logger.info(`No image path provided for section ${section}, using default`);
    // Return default image based on section
    return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  }
  
  // If the image path is absolute (starts with /), use it as is
  if (imagePath.startsWith('/')) {
    logger.debug(`Using absolute path: ${imagePath}`);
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
        // logger.debug(`Resolved relative path (./) for section: ${resolvedPath}`);
        return resolvedPath;
      }
      
      const resolvedPath = `/${section}/${folderName}/${imageName}`;
      // logger.debug(`Resolved relative path (./) with subfolder to: ${resolvedPath}`);
      return resolvedPath;
    }
    
    // Otherwise, just make it relative to the section
    const resolvedPath = `/${section}/${imageName}`;
    // logger.debug(`Resolved relative path (./) to: ${resolvedPath}`);
    return resolvedPath;
  }
  
  // Otherwise, assume it's relative to the section
  const resolvedPath = `/${section}/${imagePath}`;
  logger.debug(`Resolved standard path to: ${resolvedPath}`);
  return resolvedPath;
}

export default async function SectionPage(context: { params: { section: string } }) {
  // Properly resolve the entire params object first
  const params = await Promise.resolve(context.params);
  const section = params.section;
  
  // Use our custom blog page if it's the blog section and enabled
  if (section === 'blog' && blogConfig.enabled) {
    // Instead of directly embedding the BlogPage component, use redirect
    redirect('/blog');
  }
  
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
  
  const sectionTitle = sectionInfo.name;
  const items = [...sortedFolderItems, ...sortedDirectChildPosts] as CombinedItem[];
  
  return (
    <div className="page-transition-container w-full">
      {/* Enhanced header section with title and index content */}
      <div className="bg-white dark:bg-gray-800 py-8 mb-6 shadow-sm border-b border-gray-100 dark:border-gray-700">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">{sectionTitle}</h1>
            
            {/* Only render the index content if it exists */}
            {indexPost && indexPost.html && (
              <div className="prose max-w-none dark:prose-invert text-gray-600 dark:text-gray-300">
                <SafeHTML html={indexPost.html} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 py-4 pb-8">
        {/* Combined grid for both collections and posts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
          {items.map((item, index) => {
            if ('posts' in item) { // This is a folder/collection
              const folderName = item.slug;
              
              // Skip rendering if this folder is the same as the section
              if (folderName === section) {
                return null;
              }
              
              const folderTitle = item.indexPost?.metadata.title || 
                                folderName.charAt(0).toUpperCase() + folderName.slice(1).replace(/-/g, ' ');
              
              let folderExcerpt = '';
              if (item.indexPost?.metadata.description) {
                folderExcerpt = item.indexPost.metadata.description;
              } else if (item.indexPost?.excerpt) {
                folderExcerpt = item.indexPost.excerpt.replace(/<[^>]*>/g, '');
              } else {
                folderExcerpt = `${item.posts.length} ${item.posts.length === 1 ? 'post' : 'posts'}`;
              }
              
              const imagePath = item.indexPost?.metadata.image 
                ? getImagePath(item.indexPost.metadata.image, section, item.slug !== section ? item.slug.replace(/-/g, '_') : undefined)
                : DEFAULT_IMAGES.collection;
              
              return (
                <div key={item.fullSlug} className="card-wrapper">
                  <div className="folder-card folder-card-stacked w-full relative group">
                    <Link href={`/${item.fullSlug}`}>
                      <div className="folder-card-image-container">
                        <div className="folder-card-stack-effect"></div>
                        <SafeImage 
                          src={imagePath}
                          alt={folderTitle || 'Collection image'}
                          width={300}
                          height={200}
                          className="folder-card-image"
                        />
                      </div>
                      <div className="folder-card-content">
                        <h3 className="folder-card-title">{folderTitle}</h3>
                        <p className="folder-card-description">{folderExcerpt}</p>
                        <div className="folder-card-action">
                          <span>Browse collection</span>
                          <span className="folder-card-arrow">→</span>
                        </div>
                      </div>
                    </Link>
                    <div className="card-share-button">
                      <SocialShare
                        title={folderTitle}
                        description={folderExcerpt}
                        tags={item.indexPost?.metadata.tags}
                        isCircular={true}
                        isCompact={true}
                      />
                    </div>
                  </div>
                </div>
              );
            } else { // This is a regular post
              const post = item as Post;
              const slug = post.slug.replace(`${section}/`, '');
              let subfolder = slug.includes('/') ? slug.split('/')[0] : undefined;
              if (subfolder) {
                subfolder = subfolder.replace(/-/g, '_');
              }
              
              const cleanSlug = post.slug.startsWith(`${section}/`) ? post.slug.substring(section.length + 1) : post.slug;
              const imagePath = getImagePath(post.metadata.image, section, post.slug.replace(/-/g, '_'));
              
              return (
                <div key={post.slug} className="card-wrapper">
                  <PostCard 
                    post={post} 
                    section={section} 
                    showDate={false}
                  />
                </div>
              );
            }
          })}
        </div>
      </div>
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