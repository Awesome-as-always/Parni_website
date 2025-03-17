'use client';

import { useEffect, useRef } from 'react';

interface SafeHTMLProps {
  html: string;
  className?: string;
}

export default function SafeHTML({ html, className = '' }: SafeHTMLProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Set the HTML content
    container.innerHTML = html;

    // Execute scripts sequentially
    const scripts = Array.from(container.getElementsByTagName('script'));
    
    // Execute loader scripts first, then inline scripts
    const loaderScripts = scripts.filter(s => s.src);
    const inlineScripts = scripts.filter(s => !s.src);
    
    // Helper to create and execute a script
    const executeScript = (oldScript: HTMLScriptElement): Promise<void> => {
      return new Promise((resolve) => {
        const newScript = document.createElement('script');
        Array.from(oldScript.attributes).forEach(attr => {
          newScript.setAttribute(attr.name, attr.value);
        });
        
        // For src scripts, wait for load
        if (oldScript.src) {
          newScript.onload = () => resolve();
          newScript.onerror = () => resolve(); // Continue on error
        } else {
          newScript.innerHTML = oldScript.innerHTML;
        }
        
        oldScript.parentNode?.replaceChild(newScript, oldScript);
        
        // For inline scripts, resolve immediately
        if (!oldScript.src) {
          resolve();
        }
      });
    };

    // Execute all scripts in sequence
    async function executeScripts() {
      // Execute loaders first
      for (const script of loaderScripts) {
        await executeScript(script);
      }
      // Then execute inline scripts
      for (const script of inlineScripts) {
        await executeScript(script);
      }
    }

    executeScripts().catch(console.error);
  }, [html]);

  return <div ref={containerRef} className={className} />;
} 