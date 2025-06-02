import { notFound } from 'next/navigation';
import { getCachedSectionContent, getCachedSections, Post } from '@/lib/content';
import PostComponent from '@/components/PostComponent';
import { prepareGridItems, CombinedItem } from '@/lib/content/collectionUtils';
import CollectionDisplay from '@/components/CollectionDisplay';
import { resolveImagePath } from '@/lib/imageUtils';
import Breadcrumb from '@/components/Breadcrumb';
import FloatingShareButton from '@/components/FloatingShareButton';
import type { Metadata, ResolvingMetadata } from 'next';

interface PageProps {
  params: Promise<{
    section: string;
    slug: string[];
  }>;
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const resolvedParams = await params;
  const { section, slug: slugArray } = resolvedParams;
  const slug = slugArray.join('/');
  const fullSlug = `${section}/${slug}`;

  const posts = await getCachedSectionContent(section);
  const post = posts.find((p: Post) => p.slug === fullSlug || p.slug === `${section}/${slug}`);

  if (!post) {
    return {
      title: 'Not Found',
    };
  }

  return {
    title: post.metadata.title,
    description: post.metadata.description || post.excerpt,
  };
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params;
  const { section, slug: slugArray } = resolvedParams;
  const slug = slugArray.join('/');
  const fullSlug = `${section}/${slug}`;

  const posts = await getCachedSectionContent(section);
  const post = posts.find((p: Post) => p.slug === fullSlug || p.slug === `${section}/${slug}`);

  if (!post) {
    notFound();
  }

  // Check if this should be rendered as a collection
  const renderAsCollection = post.metadata.displayStyle === 'collection';

  let allItems: CombinedItem[] = [];
  if (renderAsCollection) {
    // Get child posts for collection rendering
    const childPosts = posts.filter((p: Post) => 
      p.slug.startsWith(`${section}/${slug}/`) && 
      p.slug !== fullSlug &&
      !p.isIndex
    );
    
    allItems = await prepareGridItems(childPosts, section);
  }

  // Prepare breadcrumb path
  const slugParts = slug.split('/');
  const breadcrumbPath = [
    { name: section.charAt(0).toUpperCase() + section.slice(1), href: `/${section}` },
    ...slugParts.map((part, index) => {
      const href = `/${section}/${slugParts.slice(0, index + 1).join('/')}`;
      const name = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');
      return { name, href };
    })
  ];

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
        <div className="w-full max-w-none overflow-x-hidden">
          <div className="breadcrumb-container w-full px-2 sm:px-4 lg:px-6">
            <div className="max-w-7xl mx-auto">
              <Breadcrumb path={breadcrumbPath} />
            </div>
          </div>
          <div className="w-full max-w-none px-0 sm:px-2 lg:px-4">
            <div className="max-w-4xl mx-auto">
              <PostComponent post={post} />
            </div>
          </div>
        </div>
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