// src/app/layout.tsx
import './globals.css';
import { Inter } from 'next/font/google';
import { Providers } from '@/app/providers';
import { getCachedSections } from '@/lib/content';
import PageLayout from '@/components/PageLayout';

const inter = Inter({ subsets: ['latin'] });

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sections = await getCachedSections();
  
  // Transform sections to match PageLayout props
  const formattedSections = sections.map(section => ({
    id: section.id,
    title: section.name
  }));
  
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className={inter.className}>
          <Providers>
            <PageLayout sections={formattedSections}>
              {children}
            </PageLayout>
          </Providers>
        </div>
      </body>
    </html>
  );
} 