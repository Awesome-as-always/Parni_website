'use client';

import { ThemeProvider } from 'next-themes';
import React from 'react';
import { Post } from '@/lib/content';

interface BlogContextType {
  posts: Post[];
  setPosts: (posts: Post[]) => void;
}

export const BlogContext = React.createContext<BlogContextType>({
  posts: [],
  setPosts: () => {}
});

export function Providers({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = React.useState<Post[]>([]);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <BlogContext.Provider value={{ posts, setPosts }}>
        {children}
      </BlogContext.Provider>
    </ThemeProvider>
  );
} 