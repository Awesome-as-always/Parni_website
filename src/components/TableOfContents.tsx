'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Link as LinkIcon } from 'lucide-react';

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
  const [headings, setHeadings] = useState<TOCHeading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const { theme } = useTheme();

  // Extract headings from content
  useEffect(() => {
    if (!content) return;

    try {
      const doc = new DOMParser().parseFromString(content, 'text/html');
      const headingElements = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
      
      const newHeadings = Array.from(headingElements).map((heading) => ({
        id: heading.id,
        text: heading.textContent || '',
        level: parseInt(heading.tagName[1])
      }));
      
      setHeadings(newHeadings);
    } catch (error) {
      setHeadings([]);
    }
  }, [content]);

  // Handle scroll spy
  useEffect(() => {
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
  };

  const scrollToHeading = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState({}, '', `#${id}`);
      if (onLinkClick) onLinkClick();
    }
  };

  // If no headings, don't render
  if (headings.length === 0) {
    return null;
  }

  return (
    <nav className="space-y-2">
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
  );
};

export default TableOfContents; 