// src/app/providers.tsx
'use client';

import { ThemeProvider } from 'next-themes';
import React from 'react';
import { BlogPostProps } from '@/lib/getBlogPosts';

interface BlogContextType {
  posts: BlogPostProps[];
  setPosts: (posts: BlogPostProps[]) => void;
}

export const BlogContext = React.createContext<BlogContextType>({
  posts: [],
  setPosts: () => {}
});

export function Providers({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = React.useState<BlogPostProps[]>([]);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <BlogContext.Provider value={{ posts, setPosts }}>
        {children}
      </BlogContext.Provider>
    </ThemeProvider>
  );
}