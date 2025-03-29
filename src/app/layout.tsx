// src/app/layout.tsx
import './globals.css';
import { Inter, Space_Grotesk } from 'next/font/google';
import type { Metadata } from 'next';
import type { NextFontWithVariable } from 'next/dist/compiled/@next/font';
import Script from 'next/script';
import Header from '@/components/Header';
import { getCachedSections } from '@/lib/content';
import { getRootPagesConfig } from '@/lib/content/pages-config';
import { Toaster } from 'react-hot-toast';
import { loadConfig } from '@/lib/content/resolver';
import { Providers } from './providers';
import MDXProvider from '@/components/MDXProvider';

// Initialize fonts at module scope with static configuration
const inter = Inter({ subsets: ['latin'] });
const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'],
  variable: '--font-space-grotesk'
}) as NextFontWithVariable;

// Load config at module scope for metadata
const config = loadConfig();
const { site } = config;

// Google Analytics Measurement ID
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_KEY;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s | ${site.title}`,
  },
  description: site.description,
  icons: {
    icon: site.images.favicon,
    shortcut: site.images.favicon,
    apple: site.images.favicon,
  },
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

// Add static rendering with revalidation
export const revalidate = 3600; // Revalidate content every hour

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch all available sections
  const sections = await getCachedSections();
  
  // Get the root .pages configuration for ordering sections
  const rootPagesConfig = await getRootPagesConfig();
  
  // Use the nav array from .pages config if available, otherwise use default order
  const orderedSectionIds = rootPagesConfig?.nav || config.layout.header.navigation.default_order;

  return (
    <html lang="en" className={`${inter.className} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        {/* Google Analytics */}
        <Script
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', {
                page_path: window.location.pathname,
                anonymize_ip: true
              });
            `,
          }}
        />
      </head>
      <body className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100" suppressHydrationWarning>
        <Providers>
          <MDXProvider>
            <div className="flex flex-col min-h-screen">
              <Header 
                sections={sections} 
                orderedSectionIds={orderedSectionIds}
                siteTitle={site.title}
              />
              <main className="flex-grow">
                {children}
              </main>
              <footer className="bg-white dark:bg-gray-800 py-6 mt-12">
                <div className="container mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
                  <p>{config.layout.footer.copyright.replace('{year}', new Date().getFullYear().toString())}</p>
                </div>
              </footer>
            </div>
          </MDXProvider>
        </Providers>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
} 