import { Metadata } from 'next';
import { loadConfig, loadPageContent } from '@/lib/content/resolver';
import dynamic from 'next/dynamic';
import DefaultHomeLayout from '@/layouts/default/home';
import Features from '@/components/home/Features';
import Link from 'next/link';
import SafeHTML from '@/components/SafeHTML';
import { markdownToHtml } from '@/lib/content/markdown';

const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });

interface HomePageContent {
  title: string;
  description: string;
  hero: {
    title: string;
    subtitle: string;
    cta: {
      text: string;
      link: string;
    };
  };
  features: {
    title: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
      icon: string;
    }>;
  };
  cta: {
    title: string;
    description: string;
    button: {
      text: string;
      link: string;
    };
  };
  content: string;
}

// Generate metadata from config
export async function generateMetadata(): Promise<Metadata> {
  const config = loadConfig();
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
      images: [
        {
          url: site.images.og,
          width: 1200,
          height: 630,
          alt: site.title,
        },
      ],
      locale: site.social.openGraph.locale,
      type: site.social.openGraph.type,
    },
    twitter: {
      card: site.social.twitter.card,
      title: site.title,
      description: site.description,
      images: [site.images.twitter],
    },
  };
}

export default async function Home() {
  // Load the home page content using the resolver
  let content = await loadPageContent('home') as HomePageContent;
  
  if (!content) {
    console.error('Error: Home page content not found');
    // Provide default content
    content = {
      title: 'Welcome to Ian Derrington\'s Space',
      description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
      hero: {
        title: 'Tomorrow\'s Innovations',
        subtitle: 'Exploring ideas at the intersection of technology, innovation, and human potential',
        cta: {
          text: 'Get in Touch',
          link: '/contact'
        }
      },
      features: {
        title: 'What I Do',
        description: 'Areas of expertise and focus',
        items: [
          {
            title: 'Research & Innovation',
            description: 'Exploring breakthrough ideas and concepts at the frontier of technology and science',
            icon: 'lightbulb'
          },
          {
            title: 'Technical Writing',
            description: 'Clear, concise explanations of complex technical concepts and emerging technologies',
            icon: 'pen'
          },
          {
            title: 'Projects & Code',
            description: 'Open-source contributions and practical implementations of innovative ideas',
            icon: 'code'
          }
        ]
      },
      cta: {
        title: 'Let\'s Connect',
        description: 'Interested in collaboration, speaking engagements, or just want to share ideas? Reach out today.',
        button: {
          text: 'Get in Touch',
          link: '/contact'
        }
      },
      content: 'Welcome to my digital garden - a space where ideas grow and evolve. Here, you\'ll find a collection of thoughts, research, and projects at the intersection of technology and human potential.'
    };
  }

  const html = await markdownToHtml(content.content || '');

  // Create components for the home page
  const CustomFeatures = () => <Features features={content.features?.items || []} />;
  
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
      cta={CustomCTA}
      heroProps={{
        title: content.title,
        description: content.description,
        cta: content.cta?.button
      }}
    />
  );
}