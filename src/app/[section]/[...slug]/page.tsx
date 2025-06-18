import { notFound } from 'next/navigation';
import { getCachedPostBySlug, getCachedChildPosts, getCachedSections, Post } from '@/lib/content';
import { generateSlug } from '@/lib/content/slugs';
import type { Metadata, ResolvingMetadata } from 'next';
import { loadConfig } from '@/lib/content/resolver';
import { DEFAULT_IMAGES } from '@/lib/constants';
import PostComponent from '@/components/PostComponent';
import FloatingShareButton from '@/components/FloatingShareButton';
import Breadcrumb from '@/components/Breadcrumb';
import { resolveImagePath } from '@/lib/imageUtils';
import { prepareGridItems, CombinedItem } from '@/lib/content/collectionUtils';
import CollectionDisplay from '@/components/CollectionDisplay';

export const revalidate = 3600;

interface PageProps {
  params: {
    section: string;
    slug: string[];
  };
}

async function getPostFromParams(params: PageProps['params']): Promise<Post | null> {
  const { section, slug } = params;
  const relativePath = [section, ...slug].join('/');
  const fullSlug = generateSlug(relativePath);
  
  // Use the cached version to prevent duplicate processing
  return await getCachedPostBySlug(fullSlug);
}

export async function generateStaticParams() {
  return [];
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;
  const { section, slug } = resolvedParams;
  
  const post = await getPostFromParams(resolvedParams);

  if (!post) {
    notFound();
  }

  let renderAsCollection = post.isIndex;

  let allItems: CombinedItem[] = [];
  if (renderAsCollection) {
    const childPosts = await getCachedChildPosts(post.slug);
    const scopeSlug = post.slug.replace(/\/index$/, '');
    const getAllNestedPosts = async (posts: Post[]): Promise<Post[]> => {
      const allPosts: Post[] = [];
      for (const post of posts) {
        allPosts.push(post);
        if (post.isIndex || post.childSlugs?.length > 0) {
          const nestedPosts = await getCachedChildPosts(post.slug);
          allPosts.push(...await getAllNestedPosts(nestedPosts));
        }
      }
      return allPosts;
    };
    const allNestedPosts = await getAllNestedPosts(childPosts);
    allItems = await prepareGridItems(allNestedPosts, scopeSlug);
  }

  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => s.id === section);
  const sectionName = sectionInfo?.name || section.charAt(0).toUpperCase() + section.slice(1);

  let breadcrumbPath = [{ name: sectionName, href: `/${section}` }];

  let currentPath = `/${section}`;
  for (let i = 0; i < slug.length - 1; i++) {
    const segment = slug[i];
    currentPath += `/${segment}`;
    const segmentName = segment.replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    breadcrumbPath.push({ name: segmentName, href: currentPath });
  }

  const finalHref = typeof post.path === 'string' && post.path 
                    ? post.path 
                    : `${currentPath}/${slug[slug.length - 1]}`;
  breadcrumbPath.push({ name: post.metadata.title, href: finalHref });

  // Get site config for structured data
  const config = loadConfig();
  return (
    <>
      {renderAsCollection ? (
        <CollectionDisplay
          indexPost={post}
          items={allItems}
          section={section}
          breadcrumbPath={breadcrumbPath}
          getImagePath={resolveImagePath}
        />
      ) : (
        <>
          <div className="breadcrumb-container">
            <Breadcrumb path={breadcrumbPath} />
          </div>
          <div className="max-w-[1600px] mx-auto px-1 sm:px-6 py-4">
            <PostComponent post={post} />
          </div>
        </>
      )}
      <FloatingShareButton
        title={post.metadata.title}
        description={post.metadata.description || post.excerpt || ''}
        tags={post.metadata.tags || []}
        shareBlurbs={post.metadata.shareBlurbs}
        isAlwaysVisible={false}
        isCollection={renderAsCollection}
        fullContent={post.content || ''}
        htmlContent={post.html || ''}
        coverImage={typeof post.metadata.coverImage === 'string' 
          ? post.metadata.coverImage 
          : post.metadata.coverImage?.url || ''}
      />
    </>
  );
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedParams = await params;
  
  const post = await getPostFromParams(resolvedParams);

  if (!post) {
    return {
      title: 'Not Found',
      description: 'The page you are looking for does not exist.',
    };
  }

  const config = loadConfig();
  const { site } = config;
  
  const parentMetadata = await parent;
  const metadataBase = parentMetadata.metadataBase || new URL(site.url);
  
  const url = `/${resolvedParams.section}/${Array.isArray(resolvedParams.slug) ? resolvedParams.slug.join('/') : resolvedParams.slug}`;
  
  const title = post.metadata.title;
  const description = post.metadata.description || post.excerpt || '';
  
  const resolvedImageUrl = resolveImagePath(
    post.metadata.coverImage,
    DEFAULT_IMAGES.post,
    resolvedParams.section,
    post.slug
  );

  const absoluteImageUrl = resolvedImageUrl.startsWith('http') 
    ? resolvedImageUrl 
    : new URL(resolvedImageUrl, metadataBase).toString();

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
      type: 'article',
      publishedTime: post.metadata.date ? new Date(post.metadata.date).toISOString() : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: title,
      description: description,
      images: [absoluteImageUrl],
    },
  };
} 