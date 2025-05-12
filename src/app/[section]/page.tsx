import { notFound, redirect } from 'next/navigation';
import { getCachedSectionContent, getCachedSections, Post } from '@/lib/content';
import { getContentDirectory } from '@/lib/content/filesystem';
import { markdownToHtml } from '@/lib/content/markdown';
import SafeHTML from '@/components/SafeHTML';
import ErrorBoundary from '@/components/ErrorBoundary';
import SocialShare from '@/components/SocialShare';
import SearchUI from '@/components/SearchUI';
import type { Metadata, ResolvingMetadata } from 'next';
import blogConfig from '@/lib/content/blog-config';
import { logger } from '@/lib/logger';
import { loadConfig } from '@/lib/content/resolver';
import { DEFAULT_IMAGES } from '@/lib/constants';
import Breadcrumb from '@/components/Breadcrumb';
import FloatingShareButton from '@/components/FloatingShareButton';
import { CoverImage, resolveImagePath } from '@/lib/imageUtils';
import { prepareGridItems, CombinedItem } from '@/lib/content/collectionUtils';
import CollectionDisplay from '@/components/CollectionDisplay';

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Add type definitions at the top of the file
interface SectionPageProps {
  params: {
    section: string;
  };
  searchParams?: { [key: string]: string | string[] | undefined };
}

// Generate static params for all sections
export async function generateStaticParams() {
  const sections = await getCachedSections();
  
  return sections.map(section => ({
    section: section.id,
  }));
}

// Generate metadata for section pages
export async function generateMetadata(
  { params }: SectionPageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  // Await params before accessing section
  const resolvedParams = await Promise.resolve(params);
  
  // Ensure params.section is available and valid
  if (!resolvedParams?.section) {
    return {
      title: 'Section Not Found',
      description: 'The requested section could not be found.',
    };
  }

  const section = resolvedParams.section;
  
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
  const rootPost = contentResult.find(post => post.isIndex && (post.slug === section || post.slug === `${section}/index`));
  
  // Load site configuration
  const config = loadConfig();
  const { site } = config;
  
  // Determine the base slug for image resolution (just the section)
  const baseSlugForImage = section;
  
  // Use the appropriate image
  let imagePath: string = resolveImagePath(
    rootPost?.metadata?.coverImage,
    rootPost?.metadata?.image,
    section, // section context
    baseSlugForImage // base slug for relative paths
  );
  
  // Fallback logic if resolveImagePath didn't find one
  if (!imagePath || imagePath === DEFAULT_IMAGES.post /* Check against the default post image */ ) {
     imagePath = DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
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
    description: description, // Use the determined description
    openGraph: {
      title: sectionTitle,
      description: description, // Use the determined description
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

export default async function SectionPage({ params }: SectionPageProps) {
  const resolvedParams = await Promise.resolve(params);
  if (!resolvedParams?.section) {
    notFound();
  }
  const { section } = resolvedParams;

  if (section === 'blog' && blogConfig.enabled) {
    redirect('/blog');
  }

  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => s.id === section);
  if (!sectionInfo) {
    notFound();
  }

  const allPostsInSection = await getCachedSectionContent(sectionInfo.id);

  // Handle top-level .md file case (remains unchanged)
  const isTopLevelMd = sectionInfo.id.endsWith('.md');
  if (isTopLevelMd) {
    const baseSlug = sectionInfo.id.replace(/\.md$/, '');
    const post = allPostsInSection.find(p => p.slug === baseSlug);
    if (post) {
      return (
        <div className="container mx-auto px-4 py-8">
          <div className="prose prose-lg max-w-none dark:prose-invert mx-auto bg-white dark:bg-gray-800 rounded-xl p-4 md:p-8 shadow-sm dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-600 dark:prose-p:text-gray-300">
            <h1 className="text-3xl md:text-4xl font-bold mb-6 font-display">{post.metadata.title || sectionInfo.name}</h1>
            <SafeHTML html={post.html} className="text-left" />
          </div>
        </div>
      );
    } else {
       notFound();
    }
  }

  // Find the index post for this section (for potential intro content)
  const indexPost = allPostsInSection.find(post => post.isIndex && (post.slug === section || post.slug === `${section}/index`));

  // Prepare items for the grid using the utility
  const allItems: CombinedItem[] = await prepareGridItems(allPostsInSection, section);

  // Prepare breadcrumb path
  const sectionDisplayName = sectionInfo.name || section.charAt(0).toUpperCase() + section.slice(1);
  const breadcrumbPath = [{ name: sectionDisplayName, href: `/${section}` }];

  return (
    <>
      {/* Use the CollectionDisplay component - Replaces the previous JSX */}
      <CollectionDisplay
        indexPost={indexPost}
        items={allItems}
        section={section}
        breadcrumbPath={breadcrumbPath}
        getImagePath={resolveImagePath}
        // defaultImage uses the component's default
      />

      {/* FloatingShareButton remains outside CollectionDisplay */}
      <FloatingShareButton
        title={indexPost?.metadata?.title || sectionDisplayName}
        description={indexPost?.metadata?.description || ''}
        tags={indexPost?.metadata?.tags || []}
        shareBlurbs={indexPost?.metadata?.shareBlurbs || {}}
        isAlwaysVisible={false}
        isCollection={true}
        fullContent={indexPost?.content || ''}
        htmlContent={indexPost?.html || ''}
        coverImage={typeof indexPost?.metadata?.coverImage === 'string' 
          ? indexPost?.metadata?.coverImage 
          : indexPost?.metadata?.coverImage?.url || ''}
      />
    </>
  );
}

