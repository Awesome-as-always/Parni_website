'use client';

import { ThemeProvider } from 'next-themes';
import React, { useEffect, useState } from 'react';
import { Post } from '@/lib/content';
import { MobileMenuProvider } from '@/contexts/MobileMenuContext';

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
        console.log('PostsLoader: Fetching posts from API...');
        const response = await fetch('/api/blog/posts?limit=500'); // Increase limit to get more posts
        const data = await response.json();
        console.log(`PostsLoader: Loaded ${data.posts.length} posts from API`);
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
        <MobileMenuProvider>
          <BlogContext.Provider value={{ posts, setPosts }}>
            <PostsLoader>
              {children}
            </PostsLoader>
          </BlogContext.Provider>
        </MobileMenuProvider>
      </ThemeWrapper>
    </ThemeProvider>
  );
} 