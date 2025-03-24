import { notFound } from 'next/navigation';
import { getCachedPostBySlug, getCachedChildPosts, getCachedSections, Post } from '@/lib/content';
import { generateSlug } from '@/lib/content/slugs';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import path from 'path';
import { getContentDirectory } from '@/lib/content/filesystem';
import { markdownToHtml, splitContentByHorizontalRule } from '@/lib/content/markdown';
import SafeHTML from '@/components/SafeHTML';
import Image from 'next/image';
import Link from 'next/link';
import SafeImage from '@/components/SafeImage';
import ImageDebug from '@/components/ImageDebug';
import FloatingShareButton from '@/components/FloatingShareButton';
import SocialShare from '@/components/SocialShare';
import type { Metadata, ResolvingMetadata } from 'next';
import DynamicChatRenderer from '@/components/DynamicChatRenderer';
import { formatDate } from '@/lib/utils/dates';
import { logger } from '@/lib/logger';
import PostCard from '@/components/PostCard';
import { loadConfig } from '@/lib/content/resolver';
import Collection from '@/components/Collection';
import { DEFAULT_IMAGES } from '@/lib/constants';

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Helper function to get image path
function getImagePath(imagePath: string | undefined, section: string, slugSegments: string[]): string {
  if (!imagePath) {
    if (section && DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]) {
      return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section];
    }
    return DEFAULT_IMAGES.post;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // Get the directory path from the slug segments
  const dirPath = [section, ...slugSegments.slice(0, -1)].join('/');

  // If we have a directory path, join it with the image path
  if (dirPath) {
    return `/${dirPath}/${cleanImagePath}`;
  }
  
  // If no directory path, the image is at the section root
  return `/${section}/${cleanImagePath}`;
}

// Generate metadata for dynamic pages
export async function generateMetadata(
  context: { params: { section: string; slug: string[] } },
  parent: ResolvingMetadata
): Promise<Metadata> {
  // Properly resolve the entire params object first
  const params = await Promise.resolve(context.params);
  const section = params.section;
  const slug = params.slug;
  
  // Construct the full slug
  const fullSlug = `${section}/${slug.join('/')}`;
  
  // Try to find the post with different slug variations
  let post = await getCachedPostBySlug(fullSlug);
  
  if (!post) {
    // Try with hyphens converted to underscores
    const underscoreSlug = fullSlug.replace(/-/g, '_');
    post = await getCachedPostBySlug(underscoreSlug);
  }
  
  if (!post) {
    // Try with underscores converted to hyphens
    const hyphenSlug = fullSlug.replace(/_/g, '-');
    post = await getCachedPostBySlug(hyphenSlug);
  }
  
  if (!post) {
    // Handle special case for index files
    if (slug[slug.length - 1] === 'index') {
      const parentSlug = `${section}/${slug.slice(0, -1).join('/')}`;
      post = await getCachedPostBySlug(parentSlug);
    }
  }
  
  if (!post) {
    // Return default metadata if post not found
    return {
      title: 'Page Not Found',
      description: 'The requested content could not be found.',
    };
  }
  
  // Get the absolute URL for post
  const config = loadConfig();
  const { site } = config;
  const metadataBase = new URL(site.url);
  const url = `/${section}/${slug.join('/')}`;
  
  // Format the title and description
  const title = post.metadata.title || 'Untitled Post';
  const description = post.metadata.description || post.excerpt || 'No description available';
  
  // Get the image path
  let imagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, slug) 
    : DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  
  // Ensure image path is absolute
  const absoluteImageUrl = imagePath.startsWith('http') 
    ? imagePath 
    : new URL(imagePath, metadataBase).toString();
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: site.title,
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: 'en_US',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteImageUrl],
      creator: site.social.twitter.handle,
    },
  };
}

// Generate static params for all posts
export async function generateStaticParams() {
  const sections = await getCachedSections();
  const params = [];
  
  for (const section of sections) {
    // Get all posts in this section
    const sectionPosts = await getCachedChildPosts(section.id);
    
    // Create params for each post
    for (const post of sectionPosts) {
      // Skip the section index post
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
      }
    }
  }
  
  return params;
}

// Main page component
export default async function PostPage(context: { params: { section: string; slug: string[] }}) {
  // Properly resolve the entire params object first
  const params = await Promise.resolve(context.params);
  const section = params.section;
  const slug = params.slug;
  
  // Validate section
  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => s.id === section);
  
  if (!sectionInfo) {
    notFound();
  }
  
  // Handle top-level .md files (like contact.md)
  if (slug.length === 1 && slug[0].endsWith('.md')) {
    logger.debug(`Handling top-level .md file: ${section}/${slug[0]}`);
    
    // Remove .md extension for the slug
    const cleanSlug = slug[0].replace(/\.md$/, '');
    const fullSlug = `${section}/${cleanSlug}`;
    
    // Try with the section prefix first
    let post = await getCachedPostBySlug(fullSlug);
    
    // If not found, try without the section prefix
    if (!post) {
      post = await getCachedPostBySlug(cleanSlug);
    }
    
    if (post) {
      logger.debug(`Found post content for ${fullSlug}: HTML length ${post.html?.length || 0} bytes`);
      return <PostComponent post={post} />;
    }
  }
  
  // Construct the full slug
  const fullSlug = `${section}/${slug.join('/')}`;
  logger.info(`Attempting to find post with slug: ${fullSlug}`);
  
  // Try with original slug
  let post = await getCachedPostBySlug(fullSlug);
  
  // If not found, try with hyphens converted to underscores
  if (!post) {
    const underscoreSlug = fullSlug.replace(/-/g, '_');
    logger.debug(`Not found with original slug, trying with underscores: ${underscoreSlug}`);
    post = await getCachedPostBySlug(underscoreSlug);
  }
  
  // If still not found, try with underscores converted to hyphens
  if (!post) {
    const hyphenSlug = fullSlug.replace(/_/g, '-');
    logger.debug(`Not found with underscores, trying with hyphens: ${hyphenSlug}`);
    post = await getCachedPostBySlug(hyphenSlug);
  }
  
  // Handle special case for index files
  if (!post && slug[slug.length - 1] === 'index') {
    // If the URL ends with /index, we should look for the parent path
    const parentSlug = `${section}/${slug.slice(0, -1).join('/')}`;
    logger.debug(`Trying parent slug for index file: ${parentSlug}`);
    const parentPost = await getCachedPostBySlug(parentSlug);
    
    if (parentPost) {
      return <Collection post={parentPost} />;
    }
  }
  
  if (!post) {
    logger.error(`Post not found for slug: ${fullSlug}`);
    logger.debug('Available slugs:');
    const allPosts = await getCachedChildPosts(section);
    allPosts.forEach(p => logger.debug(`- ${p.slug}`));
    
    // Check if this is a folder without an index.md file
    // Look for posts that have this slug as a parent
    const postsInFolder = allPosts.filter(p => {
      // Check if the post's slug starts with the current slug
      // This would indicate it's in this folder
      return p.slug.startsWith(`${fullSlug}/`);
    });
    
    if (postsInFolder.length > 0) {
      logger.info(`Found ${postsInFolder.length} posts in folder ${fullSlug}`);
      
      // Create a synthetic post for this folder
      const syntheticPost: Post = {
        slug: fullSlug,
        path: fullSlug.split('/'),
        content: '',
        html: '',
        excerpt: '',
        metadata: {
          title: slug[slug.length - 1].charAt(0).toUpperCase() + 
                 slug[slug.length - 1].slice(1).replace(/-/g, ' ').replace(/_/g, ' '),
          date: new Date().toISOString(),
        },
        isIndex: true,
        childPosts: postsInFolder,
        childSlugs: postsInFolder.map(p => p.slug),
        parentSlug: `${section}`,
        sectionId: section,
        sectionName: section,
      };
      
      return <Collection post={syntheticPost} />;
    }
    
    notFound();
  }
  
  // If this is a collection page (has child posts), use Collection component
  if (post.childPosts?.length > 0) {
    return <Collection post={post} />;
  }

  // Otherwise, render the single post view
  return (
    <>
      <PostComponent post={post} />
      <FloatingShareButton
        title={post.metadata.title}
        description={post.metadata.description}
        tags={post.metadata.tags}
        shareBlurbs={post.metadata.shareBlurbs}
      />
    </>
  );
}

interface PostOrCollectionProps {
  post: Post;
}

async function PostOrCollection({ post }: PostOrCollectionProps) {
  return <Collection post={post} />;
}

interface PostComponentProps {
  post: Post;
}

function PostComponent({ post }: PostComponentProps) {
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  // Get the path segments after the section
  const slugSegments = post.slug.split('/').slice(1);
  
  // Get the image path
  const imagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, slugSegments)
    : DEFAULT_IMAGES.post;
  
  // Check if this post should be rendered as a chat
  const renderAsChat = post.metadata.render_as === 'chat';
  
  // If rendering as chat, split the content by horizontal rules
  const contentSegments = renderAsChat ? splitContentByHorizontalRule(post.html) : [];
  
  // Check if this is a top-level .md file
  const isTopLevelMd = slugSegments.length === 1 && post.slug.endsWith('.md');
  
  return (
    <>
      <div className="bg-white dark:bg-gray-800 py-8 mb-8 shadow-sm">
        <div className="container mx-auto px-4 max-w-4xl">
          <header className="mb-4">
            <h1 className="text-4xl font-bold mb-4 text-center">{post.metadata.title}</h1>
            
            {!isTopLevelMd && (
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center">
                <div className="mb-2">
                  <Link 
                    href={post.metadata.authorUrl || '/about'} 
                    className="text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {post.metadata.author || 'Ian Derrington'}
                  </Link>
                </div>
                {post.metadata.date && (
                  <span>{formatDate(post.metadata.date)}</span>
                )}
                
                {post.metadata.categories && post.metadata.categories.length > 0 && (
                  <span className="ml-4">
                    {post.metadata.categories.join(', ')}
                  </span>
                )}
              </div>
            )}
          </header>
        </div>
      </div>
      
      <div className="container mx-auto px-4">
        <article className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          {/* Hidden attribution that will be preserved when content is copied */}
          <div className="hidden">
            Originally written by {post.metadata.author || 'Ian Derrington'} - Find more at https://ianderrington.com
          </div>
          
          {/* Featured image - only show for non-top-level .md files */}
          {!isTopLevelMd && !renderAsChat && post.metadata.image && (
            <div className="relative w-full bg-gray-200 dark:bg-gray-700 flex justify-center">
              <SafeImage 
                src={imagePath} 
                alt={post.metadata.title}
                width={1200}
                height={630}
                className="featured-image"
                priority={true}
              />
            </div>
          )}
          
          <div className={`p-8 ${renderAsChat ? 'pt-4' : ''}`}>
            {renderAsChat ? (
              <>
                {post.metadata.image && (
                  <div className="mb-8 flex justify-center">
                    <SafeImage 
                      src={imagePath} 
                      alt={post.metadata.title}
                      width={800}
                      height={400}
                      className="rounded-lg shadow-md"
                      priority={true}
                    />
                  </div>
                )}
                <div className="chat-container">
                  <DynamicChatRenderer 
                    segments={contentSegments} 
                    initialSegmentsToShow={1}
                    config={post.metadata.storyConfig}
                  />
                </div>
              </>
            ) : (
              <div className="prose max-w-none dark:prose-invert text-left">
                {post.html && <SafeHTML html={post.html} />}
              </div>
            )}
          </div>
        </article>
      </div>
    </>
  );
} 