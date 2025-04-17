'use client';

import React, { forwardRef } from 'react';
import Link from 'next/link';
import { useToast } from '../hooks/useToast';
import config from '../lib/config';

const Footer = forwardRef<HTMLElement>((props, ref) => {
  const { show } = useToast();
  const currentYear = new Date().getFullYear();

  const handleCopyFeed = async () => {
    const feedUrl = `${config.site.url}/feed.xml`;
    try {
      await navigator.clipboard.writeText(feedUrl);
      show('RSS feed URL copied to clipboard', 'success');
    } catch (err) {
      console.error('Failed to copy:', err);
      show('Failed to copy RSS feed URL', 'error');
    }
  };

  return (
    <footer className="w-full border-t border-gray-200 py-6" ref={ref}>
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          © {currentYear} {config.site.title}
        </div>
        <button
          onClick={handleCopyFeed}
          className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
        >
          <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.503 20.752c0 1.794 1.512 3.248 3.377 3.248h6.721c1.865 0 3.377-1.454 3.377-3.248V7.431H6.503v13.321zm-3.595-10.94l3.595 1.53V7.43l-3.595-1.53v3.912zM13.998 2l-3.595 1.53 3.595 1.53 3.595-1.53L13.998 2z"/>
          </svg>
          Copy RSS Feed
        </button>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer; 