// src/app/layout.tsx
import './globals.css';
import { Inter } from 'next/font/google';
import { Providers } from '@/app/providers';
import { getCachedSections } from '@/lib/content';
import { getRootPagesConfig } from '@/lib/content/pages-config';
import PageLayout from '@/components/PageLayout';
import { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import Script from 'next/script';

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
        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-KP3L4P7N');`}
        </Script>
        {/* End Google Tag Manager */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, maximum-scale=1.0, user-scalable=0" />
      </head>
      <body className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100" suppressHydrationWarning>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe 
            src="https://www.googletagmanager.com/ns.html?id=GTM-KP3L4P7N"
            height="0" 
            width="0" 
            style={{display: 'none', visibility: 'hidden'}}
          ></iframe>
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <div className={inter.className}>
          <Providers>
            <PageLayout sections={orderedSections}>
              {children}
            </PageLayout>
          </Providers>
        </div>
      </body>
    </html>
  );
} 