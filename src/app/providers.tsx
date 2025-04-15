'use client';

import { ThemeProvider } from 'next-themes';
import React, { useEffect, useState } from 'react';
import { Post } from '@/lib/content';

interface BlogContextType {
  posts: Post[];
  setPosts: (posts: Post[]) => void;
}

export const BlogContext = React.createContext<BlogContextType>({
  posts: [],
  setPosts: () => {}
});

// Posts loader component
function PostsLoader({ children }: { children: React.ReactNode }) {
  const { setPosts } = React.useContext(BlogContext);

  React.useEffect(() => {
    async function loadPosts() {
      try {
        const response = await fetch('/api/blog/posts');
        const data = await response.json();
        setPosts(data.posts);
      } catch (error) {
        console.error('Error loading posts:', error);
      }
    }
    loadPosts();
  }, [setPosts]);

  return <>{children}</>;
}

function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Force a re-render of the theme on mount
    document.documentElement.classList.remove('light', 'dark');
  }, []);

  if (!mounted) {
    return <div style={{ visibility: 'hidden' }}>{children}</div>;
  }

  return children;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = React.useState<Post[]>([]);

  return (
    <ThemeProvider 
      attribute="class" 
      defaultTheme="light"
      storageKey="blog-theme-preference"
      enableSystem={false}
      disableTransitionOnChange
    >
      <ThemeWrapper>
        <BlogContext.Provider value={{ posts, setPosts }}>
          <PostsLoader>
            {children}
          </PostsLoader>
        </BlogContext.Provider>
      </ThemeWrapper>
    </ThemeProvider>
  );
} 