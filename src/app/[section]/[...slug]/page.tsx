import { notFound } from 'next/navigation';
import { getCachedPostBySlug, getCachedChildPosts, getCachedSections, Post } from '@/lib/content';
import { generateSlug } from '@/lib/content/slugs';
import { readPagesConfig, sortByPagesConfig } from '@/lib/content/pages-config';
import path from 'path';
import { getContentDirectory } from '@/lib/content/filesystem';
import { markdownToHtml, PostMetadata } from '@/lib/content/markdown';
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
// Revert signature back to accepting params object
async function getPostFromParams(params: PageProps['params']): Promise<Post | null> {
  // Destructure params inside the helper function
  const { section, slug } = params;
  // generateSlug expects a single file path string
  // We need to reconstruct the expected file path structure
  const relativePath = path.join(section, ...slug);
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
  // Call the async data fetching function FIRST, passing params directly
  const post = await getPostFromParams(params); 

  if (!post) {
    notFound();
  }

  // Get child posts if any
  const childPosts = await getCachedChildPosts(post.slug);
  
  // Sort child posts if applicable
  // Use params.section and params.slug directly
  const postDirPath = path.join(getContentDirectory(), params.section, ...params.slug);
  const pagesConfig = await readPagesConfig(postDirPath);
  const sortedChildPosts = sortByPagesConfig(childPosts, pagesConfig);

  // Get breadcrumb path from slug
  // Use params.slug directly
  const slugPath = Array.isArray(params.slug) ? params.slug : [params.slug]; // Ensure slug is an array
  
  // Resolve the image path for the PostComponent
  // Use params.section directly
  const imagePath = resolveImagePath(
    post.metadata.coverImage, 
    post.metadata.image, 
    params.section,
    post.slug
  );

  // Determine if the post should render as a collection
  const renderAsCollection = post.isIndex; 

  // Prepare props for Collection component if needed
  // Use params.section directly
  const collectionProps: CollectionProps | null = renderAsCollection ? {
    post: post, 
    section: params.section,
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
  // Call the async data fetching function FIRST, passing params directly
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
  
  // Get the post URL - Use params.section and params.slug directly
  const url = `/${params.section}/${Array.isArray(params.slug) ? params.slug.join('/') : params.slug}`;
  
  // Get title and description
  const title = post.metadata.title;
  const description = post.metadata.description || post.excerpt || '';
  
  // Use resolveImagePath for Open Graph and Twitter images
  // Use params.section directly
  const resolvedImageUrl = resolveImagePath(
    post.metadata.coverImage ?? post.metadata.image, 
    DEFAULT_IMAGES.post, // Fallback
    params.section,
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