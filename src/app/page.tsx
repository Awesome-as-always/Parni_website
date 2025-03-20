import { Metadata } from 'next';
import { resolvePage, loadConfig } from '@/lib/content/resolver';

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
  // Get the page component and content
  const { component: PageComponent, content } = await resolvePage('home');
  
  // Render the page component with content
  return <PageComponent content={content} />;
} 