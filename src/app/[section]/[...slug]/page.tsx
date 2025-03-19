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

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

// Default images for different content types
const DEFAULT_IMAGES = {
  post: '/images/default-post.jpg',
  collection: '/images/default-collection.jpg',
  section: {
    blog: '/images/default-blog.jpg',
    fiction: '/images/default-fiction.jpg',
    musings: '/images/default-musings.jpg',
    projects: '/images/default-projects.jpg',
    about: '/images/default-about.jpg',
  }
};

// Helper function to get image path
function getImagePath(imagePath: string | undefined, section: string, slugSegments: string[]): string {
  if (!imagePath) {
    return DEFAULT_IMAGES.post;
  }

  // If the image path is already absolute or a URL, return it as is
  if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
    return imagePath;
  }

  // Remove any './' prefix from the image path
  const cleanImagePath = imagePath.replace(/^\.\//, '');

  // Get the directory path by removing the markdown file from slugSegments
  const dirPath = slugSegments
    .slice(0, -1) // Remove the markdown file name
    .map(s => s.replace(/-/g, '_'));

  // Build the path relative to the markdown file's location
  return `/${[section, ...dirPath, cleanImagePath].join('/')}`;
}

// Generate metadata for dynamic pages
// @ts-ignore - Next.js 15 has issues with this type
export async function generateMetadata(
  props: { params: { section: string; slug: string[] } },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { section, slug } = props.params;
  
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
    const parentMetadata = await parent;
    return {
      title: 'Page Not Found',
      description: 'The requested content could not be found.',
    };
  }
  
  // Get the image path
  const slugSegments = post.slug.split('/').slice(1);
  const imagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, slugSegments)
    : DEFAULT_IMAGES.post;
  
  // Get the absolute URL for images
  const parentMetadata = await parent;
  const metadataBase = parentMetadata.metadataBase || new URL('https://www.ianderrington.com');
  const absoluteImageUrl = imagePath.startsWith('http') 
    ? imagePath 
    : new URL(imagePath, metadataBase).toString();
  
  // Extract description from metadata or excerpt
  const description = post.metadata.description || post.excerpt || 'No description available';
  
  // Return the metadata
  return {
    title: post.metadata.title,
    description: description,
    openGraph: {
      title: post.metadata.title,
      description: description,
      url: `/${post.slug}`,
      siteName: 'Ian Derrington',
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: post.metadata.title,
        },
      ],
      locale: 'en_US',
      type: 'article',
      publishedTime: post.metadata.date,
      authors: post.metadata.author ? [post.metadata.author] : ['Ian Derrington'],
      tags: post.metadata.tags || post.metadata.categories,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.metadata.title,
      description: description,
      images: [absoluteImageUrl],
      creator: '@ianderrington',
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

// @ts-ignore - Next.js 15 has issues with this type
export default async function SlugPage(
  props: { params: { section: string; slug: string[] } }
) {
  const { section, slug } = props.params;
  
  // Validate section
  const sections = await getCachedSections();
  const sectionInfo = sections.find(s => s.id === section);
  
  if (!sectionInfo) {
    notFound();
  }
  
  // Handle top-level .md files (like contact.md)
  if (slug.length === 1 && slug[0].endsWith('.md')) {
    console.log('DEBUG - Handling top-level .md file:', { section, slug });
    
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
      console.log('DEBUG - Found post content:', { 
        hasHtml: !!post.html, 
        htmlLength: post.html?.length,
        content: post.content.substring(0, 100)
      });
      return <PostComponent post={post} />;
    }
  }
  
  // Construct the full slug
  const fullSlug = `${section}/${slug.join('/')}`;
  console.log('Attempting to find post with slug:', fullSlug);
  
  // Try with original slug
  let post = await getCachedPostBySlug(fullSlug);
  
  // If not found, try with hyphens converted to underscores
  if (!post) {
    const underscoreSlug = fullSlug.replace(/-/g, '_');
    console.log('Not found with original slug, trying with underscores:', underscoreSlug);
    post = await getCachedPostBySlug(underscoreSlug);
  }
  
  // If still not found, try with underscores converted to hyphens
  if (!post) {
    const hyphenSlug = fullSlug.replace(/_/g, '-');
    console.log('Not found with underscores, trying with hyphens:', hyphenSlug);
    post = await getCachedPostBySlug(hyphenSlug);
  }
  
  // Handle special case for index files
  if (!post && slug[slug.length - 1] === 'index') {
    // If the URL ends with /index, we should look for the parent path
    const parentSlug = `${section}/${slug.slice(0, -1).join('/')}`;
    console.log('Trying parent slug for index file:', parentSlug);
    const parentPost = await getCachedPostBySlug(parentSlug);
    
    if (parentPost) {
      return <PostOrCollection post={parentPost} />;
    }
  }
  
  if (!post) {
    console.error(`Post not found for slug: ${fullSlug}`);
    console.error('Available slugs:');
    const allPosts = await getCachedChildPosts(section);
    allPosts.forEach(p => console.log(`- ${p.slug}`));
    
    // Check if this is a folder without an index.md file
    // Look for posts that have this slug as a parent
    const postsInFolder = allPosts.filter(p => {
      // Check if the post's slug starts with the current slug
      // This would indicate it's in this folder
      return p.slug.startsWith(`${fullSlug}/`);
    });
    
    if (postsInFolder.length > 0) {
      console.log(`Found ${postsInFolder.length} posts in folder ${fullSlug}`);
      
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
      
      return <CollectionComponent post={syntheticPost} />;
    }
    
    notFound();
  }
  
  // If this is a collection (has child posts), render the collection view
  if (post.childPosts && post.childPosts.length > 0) {
    return <CollectionComponent post={post} />;
  }

  // Otherwise, render the single post view
  return <PostComponent post={post} />;
}

interface PostOrCollectionProps {
  post: Post;
}

async function PostOrCollection({ post }: PostOrCollectionProps) {
  // Get child posts if this is a collection
  const childPosts = await getCachedChildPosts(post.slug);
  
  // If this post has child posts, it's a collection
  if (childPosts.length > 0) {
    return <CollectionComponent post={post} />;
  }
  
  // Otherwise, it's a regular post
  return <PostComponent post={post} />;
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
    <div className="page-transition-container">
      <div className="bg-white dark:bg-gray-800 py-8 mb-8 shadow-sm">
        <div className="container mx-auto px-4 max-w-4xl">
          <header className="mb-4">
            <h1 className="text-4xl font-bold mb-4 text-center">{post.metadata.title}</h1>
            
            {!isTopLevelMd && (
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center">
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
                  <DynamicChatRenderer segments={contentSegments} initialSegmentsToShow={1} />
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

      <FloatingShareButton
        title={post.metadata.title}
        description={post.metadata.description}
        tags={post.metadata.tags}
        shareBlurbs={post.metadata.shareBlurbs}
      />
    </div>
  );
}

interface CollectionComponentProps {
  post: Post;
}

async function CollectionComponent({ post }: CollectionComponentProps) {
  const { childPosts } = post;
  
  if (!childPosts) {
    return null;
  }
  
  // Get the section from the post slug
  const section = post.slug.split('/')[0];
  // Get the path segments after the section
  const slugSegments = post.slug.split('/').slice(1);
  
  // Get the image path for the collection
  const collectionImagePath = post.metadata.image 
    ? getImagePath(post.metadata.image, section, [...slugSegments, 'index.md'])
    : DEFAULT_IMAGES.collection;
  
  // Filter out ALL index posts from the list of posts
  // Also filter out posts that have the same title as the collection name (these are likely index files)
  const nonIndexChildPosts = childPosts.filter(childPost => {
    // Skip if this is an index file
    if (childPost.isIndex) {
      return false;
    }
    
    // Skip if this post has the same title as the collection name (likely an index file)
    if (childPost.metadata.title === post.metadata.title) {
      return false;
    }
    
    // Skip if this is the collection slug (another way to identify the index file)
    if (childPost.slug === post.slug) {
      return false;
    }
    
    return true;
  });
  
  // Group posts by their parent folder
  const postsByFolder: Record<string, Post[]> = {};
  const directChildPosts: Post[] = [];
  
  nonIndexChildPosts.forEach(childPost => {
    // Convert path arrays to strings for comparison
    const currentPostPathStr = post.path.join('/');
    const childPostPathStr = childPost.path.join('/');
    
    // Get the current post directory (remove index.md if present)
    const currentPostDir = currentPostPathStr.endsWith('/index') 
      ? currentPostPathStr.substring(0, currentPostPathStr.length - 6) // Remove /index
      : currentPostPathStr;
    
    // Get the child post directory
    const childPostDir = childPostPathStr.substring(0, childPostPathStr.lastIndexOf('/'));
    
    // If the child post is in the same directory as the current post
    if (childPostDir === currentPostDir) {
      directChildPosts.push(childPost);
      return;
    }
    
    // Check if it's a direct subfolder (one level down)
    // First, remove the common prefix (current post directory)
    if (childPostDir.startsWith(currentPostDir + '/')) {
      const remainingPath = childPostDir.substring(currentPostDir.length + 1);
      
      // If there are no more slashes, it's a direct subfolder
      if (!remainingPath.includes('/')) {
        // Create a folder slug from the content directory
        const folderSlug = childPostDir;
        
        if (!postsByFolder[folderSlug]) {
          postsByFolder[folderSlug] = [];
        }
        
        postsByFolder[folderSlug].push(childPost);
      }
    }
  });
  
  // Find index posts for each folder
  const folderIndexPosts: Record<string, Post> = {};
  
  childPosts.filter(childPost => childPost.isIndex && childPost.slug !== post.slug).forEach(indexPost => {
    const parentFolder = indexPost.slug.replace('/index', '');
    if (postsByFolder[parentFolder]) {
      folderIndexPosts[parentFolder] = indexPost;
    }
  });
  
  // Read .pages configuration for this collection
  const collectionPath = post.path.join('/');
  const pagesConfig = await readPagesConfig(collectionPath);
  
  // Sort direct child posts based on .pages configuration
  const sortedDirectChildPosts = sortByPagesConfig(directChildPosts, pagesConfig);
  
  // Sort folders based on .pages configuration
  const folderSlugs = Object.keys(postsByFolder);
  const folderItems = folderSlugs.map(slug => ({
    slug: slug.split('/').pop() || '',
    fullSlug: slug,
    posts: postsByFolder[slug],
    indexPost: folderIndexPosts[slug]
  }));
  
  const sortedFolderItems = sortByPagesConfig(folderItems, pagesConfig);
  
  return (
    <div className="page-transition-container">
      <div className="bg-white dark:bg-gray-800 py-8 mb-8 shadow-sm">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <div className="relative w-full max-w-3xl mx-auto mb-8 rounded-lg overflow-hidden flex justify-center">
            <SafeImage 
              src={collectionImagePath} 
              alt={post.metadata.title}
              width={1200}
              height={630}
              className="featured-image"
              priority={true}
            />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <h1 className="text-4xl font-bold text-white">{post.metadata.title}</h1>
            </div>
          </div>
          
          {post.html && (
            <div className="prose max-w-none dark:prose-invert mx-auto text-left">
              <SafeHTML html={post.html} className="text-left" />
            </div>
          )}
        </div>
      </div>
      
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Render folder collections FIRST */}
        {sortedFolderItems.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Collections</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {sortedFolderItems.map(item => {
                const folderName = item.slug;
                const folderTitle = item.indexPost?.metadata.title || 
                                   folderName.charAt(0).toUpperCase() + folderName.slice(1).replace(/-/g, ' ');
                
                // Use the excerpt from the index post if available
                let folderExcerpt = '';
                if (item.indexPost?.excerpt) {
                  // Strip HTML tags for safety
                  folderExcerpt = item.indexPost.excerpt.replace(/<[^>]*>/g, '');
                } else {
                  folderExcerpt = `${item.posts.length} ${item.posts.length === 1 ? 'post' : 'posts'}`;
                }
                
                // Get the path segments for the folder WITHOUT appending 'index'
                const folderPathSegments = item.fullSlug.split('/').slice(1);
                
                // Get the image from the index post if available
                const imagePath = item.indexPost?.metadata.image 
                  ? getImagePath(item.indexPost.metadata.image, section, [...folderPathSegments, 'index.md'])
                  : DEFAULT_IMAGES.collection;
                
                return (
                  <FolderCard 
                    key={item.fullSlug} 
                    slug={item.fullSlug} 
                    title={folderTitle} 
                    excerpt={folderExcerpt}
                    postCount={item.posts.length}
                    imagePath={imagePath}
                    section={section}
                    folderSlug={folderPathSegments}
                  />
                );
              })}
            </div>
          </div>
        )}
        
        {/* Render direct child posts SECOND */}
        {sortedDirectChildPosts.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2 text-center">Posts</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {sortedDirectChildPosts.map(childPost => (
                <PostCard 
                  key={childPost.slug} 
                  post={childPost} 
                  section={section}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <FloatingShareButton
        title={post.metadata.title}
        description={post.metadata.description}
        tags={post.metadata.tags}
        shareBlurbs={post.metadata.shareBlurbs}
      />
    </div>
  );
}

interface PostCardProps {
  post: Post;
  section: string;
}

function PostCard({ post, section }: PostCardProps) {
  // Get the path segments after the section
  const slugSegments = post.slug.split('/').slice(1);
  const imagePath = getImagePath(post.metadata.image, section, slugSegments);
  
  // Remove section prefix from slug if it exists to avoid duplication
  const slug = post.slug.startsWith(`${section}/`) ? post.slug.substring(section.length + 1) : post.slug;
  
  return (
    <div className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
      <div className="post-card w-full relative group">
        <Link href={`/${section}/${slug}`} className="block">
          <div className="post-card-image-container">
            <SafeImage 
              src={imagePath}
              alt={post.metadata.title || 'Post image'}
              width={300}
              height={200}
              className="post-card-image"
            />
          </div>
          <div className="post-card-content">
            <h3 className="post-card-title">{post.metadata.title}</h3>
            {post.metadata.date && (
              <p className="post-card-date">{formatDate(post.metadata.date)}</p>
            )}
            {post.metadata.description && (
              <p className="post-card-description">{post.metadata.description}</p>
            )}
          </div>
        </Link>

        {/* Share button that appears on hover, positioned to extend beyond card */}
        <div className="absolute top-0 right-0 -mt-6 -mr-6 z-[9999] transition-all duration-300
          opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100
          sm:group-hover:translate-y-0 sm:translate-y-[-1rem]"
        >
          <SocialShare
            title={post.metadata.title}
            description={post.metadata.description}
            tags={post.metadata.tags}
            shareBlurbs={post.metadata.shareBlurbs}
          />
        </div>
      </div>
    </div>
  );
}

interface FolderCardProps {
  slug: string;
  title: string;
  excerpt: string;
  postCount: number;
  imagePath: string;
  section: string;
  folderSlug: string[];
}

function FolderCard({ slug, title, excerpt, postCount, imagePath, section, folderSlug }: FolderCardProps) {
  // Strip .md extension from the URL
  const href = `/${slug.replace(/\.md$/, '')}`;
  
  // Check if the excerpt already contains the post count
  const hasPostCountInExcerpt = excerpt.includes(`${postCount} ${postCount === 1 ? 'post' : 'posts'}`);
  
  return (
    <div className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5 p-1 flex justify-center" style={{ maxWidth: '280px', minWidth: '240px' }}>
      <div className="folder-card w-full relative group">
        <Link href={href} className="block">
          <div className="folder-card-image-container">
            <SafeImage 
              src={imagePath}
              alt={title || 'Collection image'}
              width={300}
              height={200}
              className="folder-card-image"
            />
          </div>
          <div className="folder-card-content">
            <h3 className="folder-card-title">{title}</h3>
            
            {!hasPostCountInExcerpt && (
              <p className="folder-card-count">{postCount} {postCount === 1 ? 'post' : 'posts'}</p>
            )}
            
            {excerpt && (
              <p className="folder-card-description">{excerpt}</p>
            )}
            
            <div className="folder-card-action">
              <span>Browse collection</span>
              <span className="folder-card-arrow">→</span>
            </div>
          </div>
        </Link>

        {/* Share button that appears on hover, positioned to extend beyond card */}
        <div className="absolute top-0 right-0 -mt-6 -mr-6 z-[9999] transition-all duration-300
          opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100
          sm:group-hover:translate-y-0 sm:translate-y-[-1rem]"
        >
          <SocialShare
            title={title}
            description={excerpt}
            shareBlurbs={{}}
          />
        </div>
      </div>
    </div>
  );
} 