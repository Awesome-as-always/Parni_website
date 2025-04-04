import { notFound } from 'next/navigation';
import { getCachedPostBySlug, getCachedChildPosts, getCachedSections, Post } from '@/lib/content';
import { generateSlug } from '@/lib/content/slugs';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import path from 'path';
import { getContentDirectory } from '@/lib/content/filesystem';
import { markdownToHtml, splitContentByHorizontalRule } from '@/lib/content/markdown';
import type { Metadata, ResolvingMetadata } from 'next';
import { formatDate } from '@/lib/utils/dates';
import { logger } from '@/lib/logger';
import { loadConfig } from '@/lib/content/resolver';
import Collection from '@/components/Collection';
import { DEFAULT_IMAGES } from '@/lib/constants';
import PostComponent from '@/components/PostComponent';
import FloatingShareButton from '@/components/FloatingShareButton';

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Add interface for coverImage
interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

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

// Add type definitions at the top of the file
interface PageProps {
  params: {
    section: string;
    slug: string[];
  };
  searchParams?: { [key: string]: string | string[] | undefined };
}

// Helper function to get post from params
async function getPostFromParams(params: { section: string; slug: string[] }) {
  const { section, slug } = params;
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
  
  return post;
}

export default async function PostPage({ params }: PageProps) {
  // Await params before accessing section and slug
  const resolvedParams = await Promise.resolve(params);
  
  // Ensure params.section and params.slug are available and valid
  if (!resolvedParams?.section || !resolvedParams?.slug) {
    notFound();
  }
  
  const section = resolvedParams.section;
  const slug = resolvedParams.slug;
  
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
        displayStyle: 'collection'
      };
      
      return <Collection post={syntheticPost} />;
    }
    
    notFound();
  }
  
  // If this is a collection page (has child posts), use Collection component
  if (post.childPosts?.length > 0 || post.isIndex) {
    return <Collection post={post} />;
  }
  
  // Only filter draft posts for individual posts, not collections
  if (!post.isIndex && post.metadata.draft) {
    notFound();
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

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // Get the post content
  const { section, slug } = params;
  const post = await getPostFromParams(params);
  
  if (!post) {
    return {
      title: 'Not Found',
      description: 'The page you are looking for does not exist.',
    };
  }

  // Load site configuration
  const config = loadConfig();
  const { site } = config;
  
  // Get the metadata base URL
  const parentMetadata = await parent;
  const metadataBase = parentMetadata.metadataBase || new URL(site.url);
  
  // Get the post URL
  const url = `/${section}/${Array.isArray(slug) ? slug.join('/') : slug}`;
  
  // Get title and description
  const title = post.metadata.title;
  const description = post.metadata.description || post.excerpt || '';
  
  // Get the image path - check coverImage first, then fall back to image
  const coverImage = typeof post.metadata.coverImage === 'string' 
    ? { url: post.metadata.coverImage } 
    : (post.metadata.coverImage as CoverImage | undefined);
    
  let imagePath = coverImage?.url || post.metadata.image || DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  
  // Ensure image path is absolute
  const absoluteImageUrl = imagePath.startsWith('http') 
    ? imagePath 
    : new URL(imagePath.startsWith('/') ? imagePath : `/${section}/${imagePath}`, metadataBase).toString();

  // Get share blurbs
  const shareBlurbs = post.metadata.shareBlurbs || {};
  
  return {
    title,
    description,
    openGraph: {
      title,
      description: shareBlurbs.facebook || description,
      url,
      siteName: site.title,
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: coverImage?.alt || title,
        },
      ],
      locale: 'en_US',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: shareBlurbs.twitter || description,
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

interface PostOrCollectionProps {
  post: Post;
}

async function PostOrCollection({ post }: PostOrCollectionProps) {
  return <Collection post={post} />;
} 