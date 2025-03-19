// src/app/layout.tsx
import './globals.css';
import { Inter, Space_Grotesk } from 'next/font/google';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import { getCachedSections } from '@/lib/content';
import ClientLayout from './client-layout';
import { getRootPagesConfig } from '@/lib/content/pages-config';
import AntiScraping from '@/components/AntiScraping';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });
const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.ianderrington.com'),
  title: {
    default: 'Ian Derrington',
    template: '%s | Ian Derrington',
  },
  description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  openGraph: {
    title: 'Ian Derrington',
    description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
    url: '/',
    siteName: 'Ian Derrington',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Ian Derrington',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ian Derrington',
    description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
    images: ['/images/twitter-image.jpg'],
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
  
  // Default order for navigation if no .pages config is found
  const defaultOrder = ['about', 'blog', 'fiction', 'musings', 'projects', 'contact'];
  
  // Use the nav array from .pages config if available, otherwise use default order
  const orderedSectionIds = rootPagesConfig?.nav || defaultOrder;
  
  return (
    <html lang="en" className={`${inter.className} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100" suppressHydrationWarning>
        <ClientLayout>
          <AntiScraping />
          <div className="flex flex-col min-h-screen">
            <Header sections={sections} orderedSectionIds={orderedSectionIds} />
            <main className="flex-grow">
              {children}
            </main>
            <footer className="bg-white dark:bg-gray-800 py-6 mt-12">
              <div className="container mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
                <p>© {new Date().getFullYear()} Ian Derrington. All rights reserved.</p>
              </div>
            </footer>
          </div>
        </ClientLayout>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
} 