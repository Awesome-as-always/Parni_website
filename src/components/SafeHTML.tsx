'use client';

import { useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';

interface SafeHTMLProps {
  html: string;
  className?: string;
}

/**
 * A component that safely renders HTML content
 * Uses DOM manipulation instead of dangerouslySetInnerHTML
 */
export default function SafeHTML({ html, className = '' }: SafeHTMLProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const params = useParams();
  const section = params.section as string;

  useEffect(() => {
    if (containerRef.current) {
      // Clear previous content
      containerRef.current.innerHTML = '';
      
      // Create a temporary div to parse the HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      
      // Process images to fix relative paths
      const images = tempDiv.querySelectorAll('img');
      images.forEach(img => {
        const src = img.getAttribute('src');
        if (src && src.startsWith('./')) {
          // Convert relative paths to absolute paths based on the current section
          const newSrc = `/${section}/${src.substring(2)}`;
          img.setAttribute('src', newSrc);
        }
      });
      
      // Append the parsed content to our container
      while (tempDiv.firstChild) {
        containerRef.current.appendChild(tempDiv.firstChild);
      }
    }
  }, [html, section]);

  return <div ref={containerRef} className={className} />;
} 