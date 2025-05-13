'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Post } from '@/lib/content';
import SafeImage from '../SafeImage';
import { LucideIcon, BookOpen, Code, Lightbulb, Clock, Star, TrendingUp, ArrowRight } from 'lucide-react';

interface FeaturedCategory {
  title: string;
  description: string;
  display_count: number;
  pinned: string[];
  posts: Post[];
}

interface FeaturedPostsProps {
  title: string;
  description: string;
  categories: {
    fiction: FeaturedCategory;
    musings: FeaturedCategory;
    projects: FeaturedCategory;
  };
  posts: Record<string, Post[]>;
}

type SortOption = 'recent' | 'popular' | 'recommended';

// Map of category to icon
const categoryIcons: Record<string, LucideIcon> = {
  fiction: BookOpen,
  musings: Lightbulb,
  projects: Code,
};

// Map of sort option to icon
const sortIcons: Record<string, LucideIcon> = {
  recent: Clock,
  popular: TrendingUp,
  recommended: Star,
};

const FeaturedPosts: React.FC<FeaturedPostsProps> = ({ 
  title, 
  description, 
  categories, 
  posts 
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('musings');
  const [sortOption, setSortOption] = useState<SortOption>('recent');
  const [isKioskMode, setIsKioskMode] = useState<boolean>(false);
  const [autoRotateCategory, setAutoRotateCategory] = useState<boolean>(false);
  const [highlightedPost, setHighlightedPost] = useState<Post | null>(null);

  // Get the category data
  const categoryKeys = Object.keys(categories).filter(
    key => categories[key as keyof typeof categories].posts?.length > 0 || 
           (posts[key] && posts[key].length > 0)
  );

  // Auto-rotate categories in kiosk mode
  useEffect(() => {
    if (isKioskMode && autoRotateCategory) {
      const interval = setInterval(() => {
        const currentIndex = categoryKeys.indexOf(activeCategory);
        const nextIndex = (currentIndex + 1) % categoryKeys.length;
        setActiveCategory(categoryKeys[nextIndex]);
      }, 10000); // Rotate every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isKioskMode, autoRotateCategory, activeCategory, categoryKeys]);

  const getCategoryPosts = (categoryKey: string) => {
    const category = categories[categoryKey as keyof typeof categories];
    
    // If we have pre-filtered posts, use those
    if (category.posts && category.posts.length > 0) {
      return category.posts;
    }

    // Otherwise, get posts from the full posts object
    const categoryPosts = posts[categoryKey] || [];
    
    // Apply sorting
    return sortPosts(categoryPosts, sortOption);
  };

  const sortPosts = (postsToSort: Post[], option: SortOption): Post[] => {
    const sorted = [...postsToSort];
    
    switch (option) {
      case 'recent':
        // Sort by date (most recent first)
        return sorted.sort((a, b) => {
          const dateA = a.metadata.date ? new Date(a.metadata.date).getTime() : 0;
          const dateB = b.metadata.date ? new Date(b.metadata.date).getTime() : 0;
          return dateB - dateA;
        });
      
      case 'popular':
        // Sort by views/popularity if available, otherwise random
        return sorted.sort((a, b) => {
          // Safely handle metadata fields that might not exist
          const viewsA = 
            typeof a.metadata.views !== 'undefined' 
              ? Number(a.metadata.views) 
              : Math.random() * 100;
          
          const viewsB = 
            typeof b.metadata.views !== 'undefined' 
              ? Number(b.metadata.views) 
              : Math.random() * 100;
          
          return viewsB - viewsA;
        });
      
      case 'recommended':
        // Sort by recommendation score if available, otherwise random
        return sorted.sort((a, b) => {
          // Safely handle metadata fields that might not exist
          const scoreA = 
            typeof a.metadata.recommendationScore !== 'undefined' 
              ? Number(a.metadata.recommendationScore) 
              : Math.random() * 100;
          
          const scoreB = 
            typeof b.metadata.recommendationScore !== 'undefined' 
              ? Number(b.metadata.recommendationScore) 
              : Math.random() * 100;
          
          return scoreB - scoreA;
        });
      
      default:
        return sorted;
    }
  };

  const getPostImage = (post: Post) => {
    // Logic to determine the post image
    if (post.metadata.coverImage) {
      // Handle both string and object formats for coverImage
      if (typeof post.metadata.coverImage === 'string') {
        // Make sure image paths are absolute
        return ensureAbsolutePath(post.metadata.coverImage, post.slug);
      } else if (typeof post.metadata.coverImage === 'object' && 'url' in post.metadata.coverImage) {
        return ensureAbsolutePath(post.metadata.coverImage.url, post.slug);
      }
    }
    
    // Default images based on category - use absolute paths
    const defaults = {
      fiction: '/images/default-fiction.jpg',
      musings: '/images/default-musings.jpg',
      projects: '/images/default-projects.jpg',
    };
    
    // Try to determine category from slug
    for (const cat of Object.keys(defaults)) {
      if (post.slug.startsWith(cat)) {
        return defaults[cat as keyof typeof defaults];
      }
    }
    
    return '/images/default-post.jpg';
  };

  // Helper function to ensure image paths are absolute
  const ensureAbsolutePath = (imagePath: string, postSlug: string): string => {
    // If the path is already absolute, return it
    if (imagePath.startsWith('/') || imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Get the directory part of the slug to create a relative path
    const slugParts = postSlug.split('/');
    // Remove the last part (the filename) to get the directory
    slugParts.pop();
    const slugDir = slugParts.join('/');
    
    // Combine with the image path for a relative URL from the post
    return `/${slugDir}/${imagePath}`;
  };

  return (
    <section className="py-16 bg-gradient-to-b from-white to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-extrabold tracking-tight text-gray-900">
              {title}
            </h2>
            <p className="mt-2 text-xl text-gray-600 max-w-3xl">
              {description}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsKioskMode(!isKioskMode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${isKioskMode 
                  ? 'bg-primary-100 text-primary-800 hover:bg-primary-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              {isKioskMode ? 'Exit Kiosk Mode' : 'Enter Kiosk Mode'}
            </button>
            
            {isKioskMode && (
              <button 
                onClick={() => setAutoRotateCategory(!autoRotateCategory)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${autoRotateCategory 
                    ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                {autoRotateCategory ? 'Auto-Rotate: On' : 'Auto-Rotate: Off'}
              </button>
            )}
          </div>
        </div>

        {/* Dual Navigation Bar - Categories and Sort Options */}
        <div className="flex flex-col md:flex-row justify-between mb-10 space-y-4 md:space-y-0">
          {/* Category Navigation */}
          <div className="inline-flex rounded-md shadow-sm" role="group">
            {categoryKeys.map((categoryKey) => {
              const category = categories[categoryKey as keyof typeof categories];
              const Icon = categoryIcons[categoryKey] || BookOpen;
              
              return (
                <button
                  key={categoryKey}
                  onClick={() => setActiveCategory(categoryKey)}
                  className={`
                    py-3 px-6 text-lg font-medium rounded-md flex items-center space-x-2
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
                    ${activeCategory === categoryKey 
                      ? 'bg-primary-600 text-white shadow-lg' 
                      : 'bg-white text-gray-700 hover:bg-gray-50'}
                    ${categoryKey === categoryKeys[0] ? 'rounded-l-lg' : ''}
                    ${categoryKey === categoryKeys[categoryKeys.length - 1] ? 'rounded-r-lg' : ''}
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{category.title}</span>
                </button>
              );
            })}
          </div>
          
          {/* Sort Options */}
          <div className="inline-flex rounded-md shadow-sm" role="group">
            {(Object.keys(sortIcons) as SortOption[]).map((option) => {
              const Icon = sortIcons[option];
              
              return (
                <button
                  key={option}
                  onClick={() => setSortOption(option)}
                  className={`
                    py-2 px-4 text-sm font-medium rounded-md flex items-center space-x-2
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
                    ${sortOption === option 
                      ? 'bg-gray-700 text-white shadow-sm' 
                      : 'bg-white text-gray-600 hover:bg-gray-50'}
                    ${option === 'recent' ? 'rounded-l-lg' : ''}
                    ${option === 'recommended' ? 'rounded-r-lg' : ''}
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="capitalize">{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeCategory}-${sortOption}-${isKioskMode}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-900">
                {categories[activeCategory as keyof typeof categories]?.title}
              </h3>
              <p className="text-gray-600 mt-2">
                {categories[activeCategory as keyof typeof categories]?.description}
              </p>
            </div>

            {/* Kiosk Mode Display */}
            {isKioskMode ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Featured Post - Large */}
                <div className="lg:col-span-2 row-span-2">
                  {highlightedPost ? (
                    <FeaturedPostCard 
                      post={highlightedPost} 
                      getPostImage={getPostImage} 
                      featured={true}
                    />
                  ) : (
                    <FeaturedPostCard 
                      post={getCategoryPosts(activeCategory)[0]} 
                      getPostImage={getPostImage} 
                      featured={true}
                    />
                  )}
                </div>
                
                {/* Right Side Grid of Posts */}
                <div className="lg:col-span-1">
                  <div className="grid grid-cols-1 gap-6">
                    {getCategoryPosts(activeCategory)
                      .slice(1, 5)
                      .map((post, index) => (
                        <motion.div
                          key={post.slug}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ 
                            opacity: 1, 
                            x: 0,
                            transition: { delay: index * 0.1 }
                          }}
                          className="cursor-pointer"
                          onClick={() => setHighlightedPost(post)}
                        >
                          <MiniPostCard 
                            post={post} 
                            getPostImage={getPostImage}
                            isSelected={highlightedPost?.slug === post.slug}
                          />
                        </motion.div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Standard Grid Display */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {getCategoryPosts(activeCategory).slice(0, 6).map((post, index) => (
                  <motion.div
                    key={post.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      transition: { delay: index * 0.1 }
                    }}
                  >
                    <PostCard post={post} getPostImage={getPostImage} />
                  </motion.div>
                ))}
              </div>
            )}

            {/* View All Button */}
            <div className="text-center mt-12">
              <Link
                href={`/${activeCategory}`}
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 transition-colors duration-300"
              >
                View all {categories[activeCategory as keyof typeof categories]?.title}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

// Post Card component used in the standard grid view
const PostCard = ({ post, getPostImage }: { post: Post, getPostImage: (post: Post) => string }) => (
  <div className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full">
    <Link href={`/${post.slug}`} className="block h-full">
      <div className="relative h-48 overflow-hidden">
        <SafeImage
          src={getPostImage(post)}
          alt={post.metadata.title}
          width={400}
          height={250}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70" />
      </div>
      <div className="p-6 flex-grow flex flex-col">
        <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors duration-300">
          {post.metadata.title}
        </h4>
        {post.metadata.description && (
          <p className="text-gray-600 mb-4 line-clamp-3">
            {post.metadata.description}
          </p>
        )}
        <div className="mt-auto flex justify-between items-center">
          <span className="text-sm text-gray-500">
            {post.metadata.date && new Date(post.metadata.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            })}
          </span>
          <span className="inline-flex items-center text-primary-600 text-sm font-medium">
            Read more
            <ArrowRight className="ml-1 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  </div>
);

// Featured Post Card component for the kiosk mode large highlight
const FeaturedPostCard = ({ 
  post, 
  getPostImage, 
  featured = false 
}: { 
  post: Post, 
  getPostImage: (post: Post) => string,
  featured?: boolean 
}) => (
  <div className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden h-full">
    <Link href={`/${post.slug}`} className="block h-full">
      <div className="relative h-96 overflow-hidden">
        <SafeImage
          src={getPostImage(post)}
          alt={post.metadata.title}
          width={1200}
          height={800}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          priority={featured}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="flex flex-col items-start">
            {post.metadata.categories && post.metadata.categories.length > 0 && (
              <span className="px-3 py-1 rounded-full bg-primary-500 text-white text-xs font-semibold mb-3">
                {post.metadata.categories[0]}
              </span>
            )}
            <h3 className="text-3xl font-bold text-white mb-3 drop-shadow-md">
              {post.metadata.title}
            </h3>
            {post.metadata.description && (
              <p className="text-white/90 mb-4 line-clamp-3 drop-shadow-md max-w-2xl">
                {post.metadata.description}
              </p>
            )}
            <div className="flex items-center mt-4">
              {post.metadata.date && (
                <span className="text-white/80 text-sm mr-6">
                  {new Date(post.metadata.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              )}
              <span className="inline-flex items-center text-white font-medium group-hover:underline">
                Read article
                <ArrowRight className="ml-2 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  </div>
);

// Mini Post Card component for the kiosk mode sidebar
const MiniPostCard = ({ 
  post, 
  getPostImage,
  isSelected = false
}: { 
  post: Post, 
  getPostImage: (post: Post) => string,
  isSelected?: boolean 
}) => (
  <div className={`
    flex items-center bg-white rounded-lg p-3 transition-all duration-300
    ${isSelected 
      ? 'border-l-4 border-primary-500 shadow-md' 
      : 'hover:bg-gray-50 border-l-4 border-transparent'}
  `}>
    <div className="flex-shrink-0 h-16 w-16 rounded-md overflow-hidden">
      <SafeImage
        src={getPostImage(post)}
        alt={post.metadata.title}
        width={100}
        height={100}
        className="h-full w-full object-cover"
      />
    </div>
    <div className="ml-4 flex-1">
      <h4 className={`font-medium line-clamp-2 ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>
        {post.metadata.title}
      </h4>
      <p className="text-xs text-gray-500 mt-1">
        {post.metadata.date && new Date(post.metadata.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })}
      </p>
    </div>
  </div>
);

export default FeaturedPosts; 