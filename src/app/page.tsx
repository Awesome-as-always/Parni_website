import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import DefaultHomeLayout from '@/layouts/default/home';
import Features from '@/components/home/Features';
import Link from 'next/link';
import SafeHTML from '@/components/SafeHTML';
import { markdownToHtml } from '@/lib/content/markdown';
import { loadSiteConfig } from '@/lib/server/config';
import { loadHomeContent, HomePageContent } from '@/lib/server/content';
import { getAllContent, Post } from '@/lib/content';

const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });
const FeaturedPosts = dynamic(() => import('@/components/home/FeaturedPosts'), { ssr: true });

// Generate metadata from config
export async function generateMetadata(): Promise<Metadata> {
  const config = loadSiteConfig();
  const { site } = config;

  return {
    title: {
      default: site.title,
      template: `%s | ${site.title}`,
    },
    description: site.description,
    metadataBase: new URL(site.url),
    openGraph: {
      title: site.title,
      description: site.description,
      url: '/',
      siteName: site.title,
      // Use default OG image if necessary
      images: [
        {
          url: '/images/og-image.jpg', // Default fallback
          width: 1200,
          height: 630,
          alt: site.title,
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: site.title,
      description: site.description,
      // Use default Twitter image if necessary
      images: ['/images/twitter-image.jpg'],
    },
  };
}

export default async function Home() {
  // Load the home page content using the server loader
  const content = loadHomeContent();
  
  if (!content) {
    console.error('Error: Home page content not found');
    throw new Error('Home page content not found. Please ensure docs/home/content.yaml exists.');
  }

  // Get all posts for featured sections
  const allPosts = await getAllContent();
  
  // Organize posts by category
  const postsByCategory: Record<string, Post[]> = {
    fiction: allPosts.filter(post => post.slug.startsWith('fiction/')),
    musings: allPosts.filter(post => post.slug.startsWith('musings/')),
    projects: allPosts.filter(post => post.slug.startsWith('projects/')),
  };

  const html = await markdownToHtml(content.content || '');

  // Create components for the home page
  const CustomFeatures = () => (
    <Features 
      features={content.features?.items || []} 
      title={content.features?.title}
      description={content.features?.description}
    />
  );
  
  const CustomFeaturedPosts = () => (
    <FeaturedPosts
      title={content.featured_posts?.title || "Featured Content"}
      description={content.featured_posts?.description || "Latest insights and discoveries"}
      categories={{
        fiction: {
          title: content.featured_posts?.fiction?.title || "Fiction",
          description: content.featured_posts?.fiction?.description || "Explore imaginative narratives",
          display_count: content.featured_posts?.fiction?.display_count || 3,
          pinned: content.featured_posts?.fiction?.pinned || [],
          posts: [],
        },
        musings: {
          title: content.featured_posts?.musings?.title || "Musings",
          description: content.featured_posts?.musings?.description || "Thoughts and reflections",
          display_count: content.featured_posts?.musings?.display_count || 3,
          pinned: content.featured_posts?.musings?.pinned || [],
          posts: [],
        },
        projects: {
          title: content.featured_posts?.projects?.title || "Projects",
          description: content.featured_posts?.projects?.description || "Technical implementations",
          display_count: content.featured_posts?.projects?.display_count || 3,
          pinned: content.featured_posts?.projects?.pinned || [],
          posts: [],
        },
      }}
      posts={postsByCategory}
    />
  );
  
  const CustomCTA = () => (
    <div className="relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-700 opacity-90" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        }} />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-16 sm:px-6 sm:py-24 lg:px-8 text-center">
        <div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-8">
            {content.cta?.title}
          </h2>
          <p className="text-xl sm:text-2xl text-blue-100 mb-12 max-w-3xl mx-auto">
            {content.cta?.description}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link
              href={content.cta?.button?.link || '/contact'}
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium rounded-xl text-blue-600 bg-white hover:bg-blue-50 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
            >
              {content.cta?.button?.text || 'Get in Touch'}
            </Link>
          </div>
        </div>
      </div>

      {/* Content preview */}
      <div className="relative max-w-4xl mx-auto px-4 pb-16">
        <div className="prose prose-lg prose-invert mx-auto text-center text-blue-100">
          <SafeHTML html={html} />
        </div>
      </div>
    </div>
  );

  return (
    <DefaultHomeLayout 
      hero={AnimatedHero}
      features={CustomFeatures}
      featuredPosts={CustomFeaturedPosts}
      cta={CustomCTA}
      heroProps={{
        title: content.hero?.title || content.title,
        description: content.hero?.subtitle || content.description,
        cta: content.hero?.cta || content.cta?.button,
        background_style: content.hero?.background_style || 'dynamic',
        background_image: content.hero?.background_image
      }}
    />
  );
}