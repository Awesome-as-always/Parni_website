import { notFound } from 'next/navigation';
import { getCachedPostBySlug, getCachedChildPosts, getCachedSections, Post } from '@/lib/content';
import { generateSlug } from '@/lib/content/slugs';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import path from 'path';
import { getContentDirectory } from '@/lib/content/filesystem';
import { markdownToHtml, splitContentByHorizontalRule, ChatSegment, PostMetadata } from '@/lib/content/markdown';
import type { Metadata, ResolvingMetadata } from 'next';
import { formatDate } from '@/lib/utils/dates';
import { logger } from '@/lib/logger';
import { loadConfig } from '@/lib/content/resolver';
import Collection from '@/components/Collection';
import { DEFAULT_IMAGES } from '@/lib/constants';
import PostComponent from '@/components/PostComponent';
import FloatingShareButton from '@/components/FloatingShareButton';
import Breadcrumb from '@/components/Breadcrumb';
import { CoverImage, resolveImagePath } from '@/lib/imageUtils';

// Re-add local definition if not exported from component
interface CollectionProps {
  post: Post;
  section: string;
}

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

interface PageProps {
  params: {
    section: string;
    slug: string[];
  };
}

// Helper function to get post data based on params
async function getPostFromParams(params: PageProps['params']): Promise<Post | null> {
  // generateSlug expects a single file path string
  // We need to reconstruct the expected file path structure
  const relativePath = path.join(params.section, ...params.slug);
  // Assuming content directory structure matches slugs, append .md (or handle .mdx)
  const filePath = `${relativePath}.md`; // Adjust if using .mdx
  const fullSlug = generateSlug(filePath);
  return await getCachedPostBySlug(fullSlug);
}

export async function generateStaticParams() {
  // TODO: Implement generateStaticParams if needed for performance
  return [];
}

export default async function Page({ params }: PageProps) {
  const post = await getPostFromParams(params);

  if (!post) {
    notFound();
  }

  // Handle content splitting correctly
  const contentParts: ChatSegment[] = splitContentByHorizontalRule(post.html);
  post.html = contentParts[0]?.content || post.html; 

  // Get child posts if any
  const childPosts = await getCachedChildPosts(post.slug);
  
  // Sort child posts if applicable
  const postDirPath = path.join(getContentDirectory(), params.section, ...params.slug);
  const pagesConfig = await readPagesConfig(postDirPath);
  const sortedChildPosts = sortByPagesConfig(childPosts, pagesConfig);

  // Get breadcrumb path from slug
  const slugPath = params.slug;
  
  // Resolve the image path for the PostComponent
  const imagePath = resolveImagePath(
    post.metadata.coverImage, 
    post.metadata.image, 
    params.section,
    post.slug
  );

  // Determine if the post should render as a collection
  const renderAsCollection = post.isIndex; 

  // Prepare props for Collection component if needed
  const collectionProps: CollectionProps | null = renderAsCollection ? {
    post: post,
    section: params.section, // Pass section prop if Collection needs it
  } : null;

  return (
    <>
      {/* Render the appropriate component based on post type */} 
      {renderAsCollection && collectionProps ? (
        <Collection {...collectionProps} />
      ) : (
        <PostComponent post={post} /> 
      )}
      <FloatingShareButton
        title={post.metadata.title}
        description={post.metadata.description || post.excerpt || ''}
        tags={post.metadata.tags || []}
        shareBlurbs={post.metadata.shareBlurbs}
      />
    </>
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
  
  // Use resolveImagePath for Open Graph and Twitter images
  const resolvedImageUrl = resolveImagePath(
    post.metadata.coverImage ?? post.metadata.image, 
    DEFAULT_IMAGES.post, // Fallback
    resolvedParams.section,
    post.slug
  );

  // Ensure image URL is absolute for metadata
  const absoluteImageUrl = resolvedImageUrl.startsWith('http') 
    ? resolvedImageUrl 
    : new URL(resolvedImageUrl, metadataBase).toString();

  // Get share blurbs
  const shareBlurbs = post.metadata.shareBlurbs || {};

  return {
    title,
    description,
    metadataBase: metadataBase,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: title,
      description: description,
      url: url,
      siteName: site.title,
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: site.social.openGraph.locale,
      type: 'article', // Assuming blog posts are articles
      publishedTime: post.metadata.date ? new Date(post.metadata.date).toISOString() : undefined,
      // Add author, tags etc. if available in post metadata
    },
    twitter: {
      card: 'summary_large_image',
      title: title,
      description: description,
      images: [absoluteImageUrl],
      // Add creator handle if available
    },
    // Add other relevant metadata like keywords, author info etc.
  };
} 