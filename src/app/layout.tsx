// src/app/layout.tsx
import './globals.css';
import { Inter, Space_Grotesk } from 'next/font/google';
import type { Metadata } from 'next';
import type { NextFontWithVariable } from 'next/dist/compiled/@next/font';
import Script from 'next/script';
import HeaderContainer from '@/components/HeaderContainer';
import Footer from '@/components/Footer';
import { getCachedSections } from '@/lib/content';
import { getRootPagesConfig } from '@/lib/content/pages-config';
import { Toaster } from 'react-hot-toast';
import { loadConfig } from '@/lib/content/resolver';
import { Providers } from './providers';
import MDXProvider from '@/components/MDXProvider';

// Initialize fonts at module scope with static configuration
const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',  // Add display swap
  preload: false    // Disable preloading
});

const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',  // Add display swap
  preload: false    // Disable preloading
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
  const sections = await getCachedSections();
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
      <body className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex flex-col min-h-screen" suppressHydrationWarning>
        <Providers>
          <MDXProvider>
            <HeaderContainer sections={sections} orderedSectionIds={orderedSectionIds} />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
          </MDXProvider>
        </Providers>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
} 