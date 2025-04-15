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

export function Providers({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = React.useState<Post[]>([]);

  return (
    <ThemeProvider 
      attribute="class" 
      defaultTheme="light"
      storageKey="blog-theme-preference"
      enableSystem={false}
    >
      <BlogContext.Provider value={{ posts, setPosts }}>
        <PostsLoader>
          {children}
        </PostsLoader>
      </BlogContext.Provider>
    </ThemeProvider>
  );
} 