'use client';

import React from 'react';
import { useTheme } from 'next-themes';
import { Link as LinkIcon, List, X } from 'lucide-react';

interface TOCHeading {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
  onLinkClick?: () => void;
}

const TableOfContents: React.FC<TableOfContentsProps> = ({ content, onLinkClick }) => {
  const [isExpanded, setIsExpanded] = React.useState(true);
  const [headings, setHeadings] = React.useState<TOCHeading[]>([]);
  const [activeId, setActiveId] = React.useState<string>('');
  const [isMobile, setIsMobile] = React.useState(false);
  const [scrollPosition, setScrollPosition] = React.useState(0);
  const [isHeaderVisible, setIsHeaderVisible] = React.useState(true);
  const { theme } = useTheme();

  // Check if mobile
  React.useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener
    window.addEventListener('resize', checkIsMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Handler scroll behavior with IntersectionObserver instead of scroll events
  React.useEffect(() => {
    const headerSentinel = document.createElement('div');
    headerSentinel.style.position = 'fixed';
    headerSentinel.style.top = '0';
    headerSentinel.style.height = '10px';
    headerSentinel.style.width = '100%';
    headerSentinel.style.pointerEvents = 'none';
    headerSentinel.style.opacity = '0';
    document.body.appendChild(headerSentinel);
    
    const observer = new IntersectionObserver(
      (entries) => {
        // When top sentinel is visible, show header (scrolling up or at top)
        // When not visible (scrolled down), check if we're scrolling up or down
        const entry = entries[0];
        if (entry.isIntersecting) {
          // At top of page or scrolling up
          setIsHeaderVisible(true);
        } else {
          // Only hide header if we're not at the top of page
          if (window.scrollY > 10) {
            setIsHeaderVisible(false);
          }
        }
      },
      { threshold: [0, 0.5, 1] }
    );
    
    if (headerSentinel) {
      observer.observe(headerSentinel);
    }
    
    return () => {
      if (headerSentinel) {
        observer.unobserve(headerSentinel);
        headerSentinel.remove();
      }
      observer.disconnect();
    };
  }, []);

  // Extract headings from content
  React.useEffect(() => {
    if (!content) return;
    
    try {
      const doc = new DOMParser().parseFromString(content, 'text/html');
      const headingElements = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
      
      const extractedHeadings = Array.from(headingElements).map(heading => ({
        id: heading.id,
        text: heading.textContent || '',
        level: parseInt(heading.tagName[1])
      }));

      setHeadings(extractedHeadings);
    } catch (error) {
      console.error('Error parsing content for TOC:', error);
    }
  }, [content]);

  // Handle scroll spy
  React.useEffect(() => {
    if (headings.length === 0) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -80% 0px' }
    );

    headings.forEach(heading => {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [headings]);

  // Share handlers
  const handleCopyLink = async (id: string) => {
    const url = `${window.location.href.split('#')[0]}#${id}`;
    await navigator.clipboard.writeText(url);
    // Could add toast notification here
  };

  const scrollToHeading = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      // Update URL without triggering a scroll
      window.history.pushState({}, '', `#${id}`);
      // Call onLinkClick if provided
      if (onLinkClick) onLinkClick();
    }
  };

  // Get top position based on header visibility
  const getTopPosition = () => {
    if (isMobile) {
      return isHeaderVisible ? '4rem' : '0';
    } else {
      return '4rem'; // Desktop always has a consistent position
    }
  };

  // If no headings, don't render
  if (headings.length === 0) {
    return null;
  }

  return (
    <div 
      className={`
        w-72 shrink-0 sticky overflow-y-auto
        border-l border-gray-200 dark:border-gray-700
        bg-white/50 dark:bg-gray-800/90
        transition-all duration-200 ease-in-out
        ${isExpanded ? 'pl-8 pr-4' : 'w-16 px-4'}
        ${isMobile ? 'max-h-[70vh]' : 'max-h-[calc(100vh-4rem)]'}
      `}
      style={{ top: getTopPosition() }}
    >
      <div className="flex justify-between items-center mb-6 pt-4">
        <h3 className={`font-medium text-gray-700 dark:text-gray-300 ${isExpanded ? 'block' : 'hidden'}`}>
          Contents
        </h3>
        <div className="flex gap-2">
          {isMobile && (
            <button
              onClick={onLinkClick}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
              title="Close table of contents"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-2 rounded-lg
              transition-colors duration-200
              ${isExpanded 
                ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-900 dark:text-blue-300' 
                : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
            title={isExpanded ? 'Collapse table of contents' : 'Expand table of contents'}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      <nav className={`
        space-y-2
        transition-opacity duration-200
        ${isExpanded ? 'opacity-100' : 'opacity-0 invisible'}
        pb-8
      `}>
        {headings.map(heading => (
          <div
            key={heading.id}
            className="flex items-center group"
            style={{ marginLeft: `${(heading.level - 1) * 0.75}rem` }}
          >
            <a
              href={`#${heading.id}`}
              onClick={(e) => scrollToHeading(e, heading.id)}
              className={`
                py-1.5 text-sm flex-grow
                ${activeId === heading.id 
                  ? 'text-blue-600 dark:text-blue-400 font-medium' 
                  : 'text-gray-700 dark:text-gray-300'
                }
                hover:text-blue-800 dark:hover:text-blue-300
                transition-colors duration-200
              `}
            >
              {heading.text}
            </a>
            <button
              onClick={() => handleCopyLink(heading.id)}
              className="opacity-0 group-hover:opacity-100 transition-all duration-200 p-1"
              title="Copy link to section"
            >
              <LinkIcon size={14} className="text-gray-400 hover:text-gray-600 
                dark:text-gray-500 dark:hover:text-gray-300
                transition-colors duration-200" 
              />
            </button>
          </div>
        ))}
      </nav>
    </div>
  );
};

export default TableOfContents; 