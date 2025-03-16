// src/app/layout.tsx
import './globals.css';
import { Inter, Space_Grotesk } from 'next/font/google';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import ClientLayout from './client-layout';
import { getSections } from '@/lib/getSections';

const inter = Inter({ subsets: ['latin'] });
const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.ianderrington.com'), // Updated to Ian's domain
  title: {
    default: 'Ian Derrington',
    template: '%s | Ian Derrington',
  },
  description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
  openGraph: {
    title: 'Ian Derrington',
    description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
    url: '/',
    siteName: 'Ian Derrington',
    images: [
      {
        url: '/images/og-image.jpg', // You may want to update this image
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
    images: ['/images/twitter-image.jpg'], // You may want to update this image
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
  const sections = await getSections();
  
  return (
    <html lang="en" className={`${inter.className} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ClientLayout>
          <div className="flex flex-col min-h-screen">
            <Header sections={sections} />
            <main className="flex-grow">
              {children}
            </main>
          </div>
        </ClientLayout>
      </body>
    </html>
  );
}

