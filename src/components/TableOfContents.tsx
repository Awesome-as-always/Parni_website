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
      
      // Get all headings
      const headingElements = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
      // Get all standalone anchors (not inside headings)
      const anchorElements = doc.querySelectorAll('a[id]');
      
      // Process heading elements
      const newHeadings = Array.from(headingElements).map((heading) => {
        // Clean any user-content- prefixes from IDs
        const headingId = heading.id.replace(/^user-content-/, '');
        
        return {
          id: headingId,
          text: heading.textContent || '',
          level: parseInt(heading.tagName[1])
        };
      });
      
      // Add any standalone anchors that might be used for navigation
      Array.from(anchorElements).forEach((anchor) => {
        // Skip anchors that are children of headings (already processed)
        if (anchor.parentElement?.tagName.match(/^H[1-6]$/)) {
          return;
        }
        
        // Clean any user-content- prefixes from anchor IDs
        const anchorId = anchor.id.replace(/^user-content-/, '');
        
        // Find the next heading element after this anchor
        let nextHeading = anchor.nextElementSibling;
        while (nextHeading && !nextHeading.tagName.match(/^H[1-6]$/)) {
          nextHeading = nextHeading.nextElementSibling;
        }
        
        if (nextHeading && nextHeading.tagName.match(/^H[1-6]$/)) {
          const headingText = nextHeading.textContent || '';
          const level = parseInt(nextHeading.tagName[1]);
          
          // Check if this heading already exists in our list with a different ID
          const existingIndex = newHeadings.findIndex(
            h => h.text === headingText && h.level === level
          );
          
          if (existingIndex >= 0) {
            // If the heading exists but has a different ID, update it
            // This happens when anchor is separate from heading
            if (!nextHeading.id && anchor.id) {
              newHeadings[existingIndex].id = anchorId;
            }
          } else {
            // If heading isn't in our list, add it with this anchor ID
            newHeadings.push({
              id: anchorId,
              text: headingText,
              level: level
            });
          }
        }
      });
      
      // Filter out any headings without IDs and sort by their position in the document
      const filteredHeadings = newHeadings.filter(heading => heading.id.length > 0);
      setHeadings(filteredHeadings);
    } catch (error) {
      console.error('Error processing table of contents:', error);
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
            // Clean any user-content- prefix
            const id = entry.target.id.replace(/^user-content-/, '');
            setActiveId(id);
          }
        });
      },
      { rootMargin: '-20% 0px -80% 0px' }
    );

    headings.forEach(heading => {
      // Try both with and without user-content- prefix
      let element = document.getElementById(heading.id);
      if (!element) {
        // If not found, try with user-content- prefix
        element = document.getElementById(`user-content-${heading.id}`);
      }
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
    
    // Try to find element with and without user-content- prefix
    let element = document.getElementById(id);
    if (!element) {
      element = document.getElementById(`user-content-${id}`);
    }
    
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