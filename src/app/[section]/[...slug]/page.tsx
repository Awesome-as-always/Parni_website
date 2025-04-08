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
import Breadcrumb from '@/components/Breadcrumb';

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
  // Await params before destructuring
  const resolvedParams = await Promise.resolve(params);
  const { section, slug } = resolvedParams;
  
  const fullSlug = `${section}/${slug.join('/')}`;
  
  // Try to find the post with different slug variations
  let post = await getCachedPostBySlug(fullSlug);
  
  // If not found, try with hyphens converted to underscores
  if (!post) {
    const underscoreSlug = fullSlug.replace(/-/g, '_');
    post = await getCachedPostBySlug(underscoreSlug);
  }
  
  // If still not found, try with underscores converted to hyphens
  if (!post) {
    const hyphenSlug = fullSlug.replace(/_/g, '-');
    post = await getCachedPostBySlug(hyphenSlug);
  }
  
  return post;
}

export default async function PostPage({ params }: PageProps) {
  // Await params before using them
  const resolvedParams = await Promise.resolve(params);
  const post = await getPostFromParams(resolvedParams);
  
  if (!post) {
    notFound();
  }

  // Validate section
  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => s.id === resolvedParams.section);
  
  if (!sectionInfo) {
    notFound();
  }

  // Get breadcrumb path from slug
  const breadcrumbPath = resolvedParams.slug;

  // Render with consistent layout structure
  return (
    <div className="w-full">
      <div className="flex flex-col items-center w-full">
        <Breadcrumb path={breadcrumbPath} />
        {post.isIndex ? (
          <Collection post={post} />
        ) : (
          <>
            <PostComponent post={post} />
            <FloatingShareButton
              title={post.metadata.title}
              description={post.metadata.description}
              tags={post.metadata.tags}
              shareBlurbs={post.metadata.shareBlurbs}
            />
          </>
        )}
      </div>
    </div>
  );
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // Await params before using them
  const resolvedParams = await Promise.resolve(params);
  const post = await getPostFromParams(resolvedParams);
  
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