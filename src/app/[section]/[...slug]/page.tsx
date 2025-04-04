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
import { resolveImagePath } from '@/lib/utils/paths';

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
async function findPost(params: { section: string; slug: string[] }) {
  const resolvedParams = await Promise.resolve(params);
  const { section, slug } = resolvedParams;
  
  // Handle top-level .md files (like contact.md)
  if (slug.length === 1 && slug[0].endsWith('.md')) {
    logger.debug(`Handling top-level .md file: ${section}/${slug[0]}`);
    
    // Remove .md extension for the slug
    const cleanSlug = slug[0].replace(/\.md$/, '');
    const fullSlug = `${section}/${cleanSlug}`;
    
    // Try with the section prefix first
    let foundPost = await getCachedPostBySlug(fullSlug);
    
    // If not found, try without the section prefix
    if (!foundPost) {
      foundPost = await getCachedPostBySlug(cleanSlug);
    }
    
    if (foundPost) {
      logger.debug(`Found post content for ${fullSlug}: HTML length ${foundPost.html?.length || 0} bytes`);
      return foundPost;
    }
  }

  // Construct the full slug
  const fullSlug = `${section}/${slug.join('/')}`;
  logger.info(`Attempting to find post with slug: ${fullSlug}`);
  
  // Try with original slug
  let foundPost = await getCachedPostBySlug(fullSlug);
  
  // If not found, try with hyphens converted to underscores
  if (!foundPost) {
    const underscoreSlug = fullSlug.replace(/-/g, '_');
    logger.debug(`Not found with original slug, trying with underscores: ${underscoreSlug}`);
    foundPost = await getCachedPostBySlug(underscoreSlug);
  }
  
  // If still not found, try with underscores converted to hyphens
  if (!foundPost) {
    const hyphenSlug = fullSlug.replace(/_/g, '-');
    logger.debug(`Not found with underscores, trying with hyphens: ${hyphenSlug}`);
    foundPost = await getCachedPostBySlug(hyphenSlug);
  }
  
  // Handle special case for index files
  if (!foundPost && slug[slug.length - 1] === 'index') {
    // If the URL ends with /index, we should look for the parent path
    const parentSlug = `${section}/${slug.slice(0, -1).join('/')}`;
    logger.debug(`Trying parent slug for index file: ${parentSlug}`);
    foundPost = await getCachedPostBySlug(parentSlug);
  }

  if (!foundPost) {
    logger.error(`Post not found for slug: ${fullSlug}`);
    logger.debug('Available slugs:');
    const allPosts = await getCachedChildPosts(section);
    allPosts.forEach(p => logger.debug(`- ${p.slug}`));
    
    // Check if this is a folder without an index.md file
    const postsInFolder = allPosts.filter(p => p.slug.startsWith(`${fullSlug}/`));
    
    if (postsInFolder.length > 0) {
      logger.info(`Found ${postsInFolder.length} posts in folder ${fullSlug}`);
      
      // Create a synthetic post for this folder
      foundPost = {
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
        displayStyle: 'collection',
        parentSlug: section,
        sectionId: section,
        sectionName: section
      };
    }
  }
  
  return foundPost;
}

export default async function PostPage({ params }: PageProps) {
  const { section, slug } = params;
  const fullSlug = slug ? `${section}/${slug.join('/')}` : section;
  
  const post = await findPost(params);
  if (!post) {
    notFound();
  }

  // Get child posts for collections
  const childPosts = post.isIndex ? await getCachedChildPosts(post.slug) : [];

  // Sort child posts by date if available, otherwise by title
  const sortedChildPosts = childPosts.sort((a, b) => {
    if (a.metadata.date && b.metadata.date) {
      return new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime();
    }
    return (a.metadata.title || '').localeCompare(b.metadata.title || '');
  });

  // If this is a collection/index page, render the collection view
  if (post.isIndex || post.displayStyle === 'collection') {
    return (
      <div className="collection-page">
        <Collection
          post={post}
          items={sortedChildPosts}
          section={section}
          defaultImage={DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section]}
        />
      </div>
    );
  }

  // Otherwise, render the post
  return (
    <div className="post-page">
      <PostComponent post={post} section={section} />
      <FloatingShareButton
        title={post.metadata.title}
        description={post.metadata.description}
        tags={post.metadata.tags}
        shareBlurbs={post.metadata.shareBlurbs}
      />
    </div>
  );
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // Await params before accessing
  const resolvedParams = await Promise.resolve(params);
  
  // Get the post content
  const post = await findPost(resolvedParams);
  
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
  const url = `/${resolvedParams.section}/${Array.isArray(resolvedParams.slug) ? resolvedParams.slug.join('/') : resolvedParams.slug}`;
  
  // Get title and description
  const title = post.metadata.title;
  const description = post.metadata.description || post.excerpt || '';
  
  // Get the image path - check coverImage first, then fall back to image
  const coverImage = typeof post.metadata.coverImage === 'string' 
    ? { url: post.metadata.coverImage } 
    : (post.metadata.coverImage as CoverImage | undefined);
    
  let imagePath = coverImage?.url || post.metadata.image || DEFAULT_IMAGES.section[resolvedParams.section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  
  // Ensure image path is absolute
  const absoluteImageUrl = imagePath.startsWith('http') 
    ? imagePath 
    : new URL(imagePath.startsWith('/') ? imagePath : `/${resolvedParams.section}/${imagePath}`, metadataBase).toString();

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