import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Post } from '@/lib/content';
import { getCachedAllContent } from '@/lib/content';
import { loadPageContent } from '@/lib/content/resolver';

// Define icon components
const IconComponents = {
  lightbulb: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  pen: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    </svg>
  ),
  code: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  brain: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  ),
  users: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  book: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
  )
};

// Dynamically import components
const BlogCard = dynamic(() => import('@/components/BlogCard'), { ssr: true });

// Featured Posts Carousel
const FeaturedPosts = ({ posts, title, description }: { posts: Post[]; title: string; description: string }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % posts.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [posts.length]);

  const currentPost = posts[currentIndex];

  return (
    <section className="py-12 bg-gray-50 w-screen">
      <div className="container w-full px-4 md:px-8 lg:px-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold mb-4">{title}</h2>
          <p className="text-gray-600">{description}</p>
        </div>
        <div className="w-full mx-auto">
          <motion.div
            key={currentPost.slug}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-lg shadow-lg overflow-hidden"
          >
            <div className="md:flex">
              <div className="md:flex-shrink-0">
                {currentPost.metadata.coverImage && (
                  <img
                    className="h-64 w-full object-cover md:w-64"
                    src={typeof currentPost.metadata.coverImage === 'string' 
                      ? currentPost.metadata.coverImage 
                      : currentPost.metadata.coverImage.url}
                    alt={typeof currentPost.metadata.coverImage === 'string'
                      ? currentPost.metadata.title
                      : currentPost.metadata.coverImage.alt || currentPost.metadata.title}
                  />
                )}
              </div>
              <div className="p-8 w-full">
                <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">
                  {currentPost.metadata.categories?.[0] || 'Blog'}
                </div>
                <Link
                  href={`/blog/${currentPost.slug}`}
                  className="block mt-1 text-lg leading-tight font-medium text-black hover:underline"
                >
                  {currentPost.metadata.title}
                </Link>
                <p className="mt-2 text-gray-500">{currentPost.metadata.description || currentPost.excerpt}</p>
                <div className="mt-4">
                  <span className="text-gray-500 text-sm">
                    {new Date(currentPost.metadata.date).toLocaleDateString()}
                  </span>
                  {currentPost.metadata.tags && currentPost.metadata.tags.length > 0 && (
                    <div className="mt-2">
                      {currentPost.metadata.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
          <div className="flex justify-center mt-4">
            {posts.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`mx-1 w-3 h-3 rounded-full ${
                  index === currentIndex ? 'bg-indigo-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Features Grid
const Features = ({ title, description, items }: { title: string; description: string; items: any[] }) => (
  <div className="w-full text-center">
    <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">{title}</h2>
    <p className="text-gray-600 dark:text-gray-400 mb-10">{description}</p>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
      {items.map((feature, index) => {
        const Icon = IconComponents[feature.icon as keyof typeof IconComponents] || IconComponents.lightbulb;
        return (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow h-full"
          >
            <div className="text-blue-600 dark:text-blue-400 mb-4">
              <Icon />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">{feature.title}</h3>
            <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
          </div>
        );
      })}
    </div>
  </div>
);

interface HomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: {
      text: string;
      link: string;
    };
  };
  featured_posts: {
    title: string;
    description: string;
    pinned: string[];
  };
  features: {
    title: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
      icon: keyof typeof IconComponents;
    }>;
  };
  cta: {
    title: string;
    description: string;
    button: {
      text: string;
      link: string;
    };
  };
}

export default async function HomePage() {
  // Load content configuration
  const content = (await loadPageContent('home')) as HomePageContent;
  if (!content) {
    throw new Error('Failed to load home page content');
  }
  
  // Get all blog posts
  const allPosts = await getCachedAllContent();
  
  // Get featured posts
  const pinnedPosts = content.featured_posts.pinned
    .map(slug => allPosts.find(post => post.slug === slug))
    .filter((post): post is Post => post !== undefined);
  
  // Get recent posts excluding pinned ones
  const recentPosts = allPosts
    .filter(post => !content.featured_posts.pinned.includes(post.slug))
    .slice(0, 3);
  
  // Combine pinned and recent posts
  const featuredPosts = [...pinnedPosts, ...recentPosts];

  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 m-0 p-0">
      {/* Hero Section */}
      <div className="relative w-full min-h-screen flex items-center justify-center mt-[-100px] pt-[64px]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white dark:to-gray-900 z-10" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-20 text-center px-4 sm:px-6 w-full"
        >
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-black mb-6">
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
              {content.hero.title.split(' ')[0]}
            </span>
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400">
              {content.hero.title.split(' ')[1]}
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-700 dark:text-gray-300 max-w-4xl mx-auto">
            {content.hero.subtitle}
          </p>
          <Link
            href={content.hero.cta.link}
            className="inline-block px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-colors dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {content.hero.cta.text} →
          </Link>
        </motion.div>
        
        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-12 left-1/2 transform -translate-x-1/2 z-20 flex flex-col items-center"
        >
          <motion.p
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-white text-sm mb-2 font-medium"
          >
            Scroll to explore
          </motion.p>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-8 h-12 rounded-full border-2 border-white/50 flex items-start justify-center p-1"
          >
            <motion.div
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2 h-3 bg-white/70 rounded-full"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Featured Posts Section */}
      <FeaturedPosts 
        posts={featuredPosts}
        title={content.featured_posts.title}
        description={content.featured_posts.description}
      />

      {/* Features Section */}
      <div className="relative z-10 w-screen bg-gray-50 dark:bg-gray-900 py-20">
        <div className="w-full px-4 md:px-8 lg:px-16 xl:px-24">
          <Features 
            title={content.features.title}
            description={content.features.description}
            items={content.features.items}
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative z-10 w-screen bg-white dark:bg-gray-800 py-20">
        <div className="w-full px-4 md:px-8 lg:px-16 xl:px-24 text-center">
          <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            {content.cta.title}
          </h2>
          <p className="text-xl mb-10 text-gray-600 dark:text-gray-400 max-w-4xl mx-auto">
            {content.cta.description}
          </p>
          <Link
            href={content.cta.button.link}
            className="inline-block px-10 py-5 text-lg font-semibold text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-colors dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {content.cta.button.text} →
          </Link>
        </div>
      </div>
    </div>
  );
} 