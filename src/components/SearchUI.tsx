'use client';

import React from 'react';
import { BlogPostProps } from '@/lib/getBlogPosts';
import Link from 'next/link';

interface SearchUIProps {
  query: string;
  results: BlogPostProps[];
  onClose: () => void;
}

const SearchUI: React.FC<SearchUIProps> = ({ query, results, onClose }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-4xl font-bold text-white mb-8 font-display">
        Search Results for &quot;{query}&quot;
      </h1>
      {searchResults.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchResults.map(post => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">
            No results found for &quot;{query}&quot;
          </p>
        </div>
      </div>
    </div>
  );
};

export default SearchUI; 