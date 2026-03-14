// src/app/layout.tsx
import './globals.css';
import 'katex/dist/katex.min.css';
import { Inter } from 'next/font/google';
import { Providers } from '@/app/providers';
import { getCachedSections } from '@/lib/content';
import { getRootPagesConfig } from '@/lib/content/pages-config';
import PageLayout from '@/components/PageLayout';
import { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { Analytics } from '@/components/Analytics';
import { loadSiteConfig } from '@/lib/server/config';
import ErrorBoundary from '@/components/ErrorBoundary';
import { PersonSchema, WebSiteSchema } from '@/components/seo';
import { AIChat } from '@/components/chat/AIChat';
// TTSInit temporarily disabled for debugging build issues
// import TTSInit from '@/components/TTSInitializer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  alternates: {
    types: {
      'application/rss+xml': '/api/feed',
      'application/atom+xml': '/api/feed?format=atom',
      'application/json': '/api/feed?format=json',
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sections = await getCachedSections();
  const pagesConfig = await getRootPagesConfig();
  const config = loadSiteConfig();
  
  // Transform sections to match PageLayout props
  const formattedSections = sections.map(section => ({
    id: section.id,
    title: section.name
  }));

  // Create ordered sections based on .pages config
  const orderedSections = pagesConfig?.nav
    ? pagesConfig.nav.map(navItem => {
        const section = formattedSections.find(s => 
          s.id === navItem || 
          s.id === `${navItem}.md` || 
          s.id.replace(/\.md$/, '') === navItem
        );
        return section;
      }).filter((s): s is NonNullable<typeof s> => s !== undefined)
    : formattedSections;
  
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <PersonSchema />
        <WebSiteSchema />
      </head>
      <body className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100" suppressHydrationWarning>
        <Analytics />
        <div className={inter.className}>
          <Providers>
            <PageLayout sections={orderedSections} config={config}>
              {children}
            </PageLayout>
            <AIChat />
          </Providers>
        </div>
        {/* <TTSInit /> - temporarily disabled for build debugging */}
      </body>
    </html>
  );
} 