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
import CardGrid from '@/components/CardGrid';
import { DEFAULT_IMAGES } from '@/lib/constants';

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
  const rootPost = contentResult.find(post => post.slug === section || post.slug === `${section}/index`);
  
  // Load site configuration
  const config = loadConfig();
  const { site } = config;
  
  // Use the appropriate image
  let imagePath: string = getImagePath(
    rootPost?.metadata?.coverImage ?? rootPost?.metadata?.image,
    DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post,
    section,
    rootPost?.slug || section
  );
  
  // If we have a root post with an image, use that instead
  if (rootPost && (rootPost.metadata.coverImage || rootPost.metadata.image)) {
    imagePath = getImagePath(
      rootPost.metadata.coverImage ?? rootPost.metadata.image,
      DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post,
      section,
      rootPost.slug
    );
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

// Add type definitions at the top of the file
type FolderItem = {
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
};

type CombinedItem = FolderItem | Post;

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

// Helper function to get image path
function getImagePath(coverImage: CoverImage | string | null | undefined, fallbackImage: string | undefined, section: string, fullSlug: string): string {
  // Handle coverImage object or string, ensuring null becomes undefined
  const imageUrl = coverImage 
    ? (typeof coverImage === 'string' ? coverImage : coverImage.url) 
    : undefined;
  
  const imagePath = imageUrl || fallbackImage;

  if (!imagePath) {
    // Return default image based on section
    return DEFAULT_IMAGES.section[section as keyof typeof DEFAULT_IMAGES.section] || DEFAULT_IMAGES.post;
  }

  // If the image path is absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // Convert hyphens to underscores in the path segments
  const convertedSlug = fullSlug.split('/').map(segment => segment.replace(/-/g, '_')).join('/');

  // If the path starts with 'images/', it's relative to the current folder
  if (cleanImagePath.startsWith('images/')) {
    // Get the parent directory path from the full slug
    const parentPath = convertedSlug.split('/').slice(0, -1).join('/');
    // Get the content directory name from config
    const contentDir = getContentDirectory().split('/').pop() || 'docs';
    // Construct the path relative to the content directory
    return `/${contentDir}/${parentPath}/${cleanImagePath}`;
  }

  // Otherwise, assume it's relative to the section root
  // Convert section name if it contains hyphens
  const convertedSection = section.replace(/-/g, '_');
  const contentDir = getContentDirectory().split('/').pop() || 'docs';
  return `/${contentDir}/${convertedSection}/${cleanImagePath}`;
}

export default async function SectionPage({ params }: SectionPageProps) {
  // Await params before accessing section
  const resolvedParams = await Promise.resolve(params);
  
  // Ensure params.section is available and valid
  if (!resolvedParams?.section) {
    notFound();
  }
  
  const section = resolvedParams.section;
  
  // Use our custom blog page if it's the blog section and enabled
  if (section === 'blog' && blogConfig.enabled) {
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
  const nonIndexPosts = posts.filter(post => {
    if (post.isIndex) return false;
    if (post.metadata.title === sectionInfo.name) return false;
    if (post.slug === section) return false;
    return true;
  });
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
  nonIndexPosts.forEach(post => {
    const relativePath = post.slug.replace(`${section}/`, '');
    
    if (relativePath.includes('/')) {
      const folderName = relativePath.split('/')[0];
      const folderSlug = `${section}/${folderName}`;
      
      if (folderName === section) {
        return;
      }
      
      if (!postsByFolder[folderSlug]) {
        postsByFolder[folderSlug] = [];
      }
      
      postsByFolder[folderSlug].push(post);
    } else {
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
  
  // Sort content based on .pages config
  const sectionPath = path.join(getContentDirectory(), section);
  const pagesConfig = await readPagesConfig(sectionPath);
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  
  // Sort and prepare folder items
  const folderItems = Object.keys(postsByFolder).map(slug => ({
    slug: slug.split('/').pop() || '',
    fullSlug: slug,
    posts: postsByFolder[slug],
    indexPost: folderIndexPosts[slug]
  }));
  
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  
  // Combine all items
  const allItems = [...sortedFolderItems, ...sortedDirectChildPosts];
  
  return (
    <div className="page-transition-container w-full">
      {/* Enhanced header section with title and index content */}
      <div className="bg-white dark:bg-gray-800 py-6 mb-4 shadow-sm border-b border-gray-100 dark:border-gray-700">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">{sectionInfo.name}</h1>
            
            {/* Only render the index content if it exists */}
            {indexPost && indexPost.html && (
              <div className="prose max-w-none dark:prose-invert text-gray-600 dark:text-gray-300">
                <SafeHTML html={indexPost.html} />
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 sm:px-6 py-4">
        <CardGrid 
          items={allItems}
          section={section}
          getImagePath={getImagePath}
          defaultImage={DEFAULT_IMAGES.collection}
        />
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