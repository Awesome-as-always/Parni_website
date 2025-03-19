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

    // Find all scripts
    const scripts = Array.from(container.getElementsByTagName('script'));
    
    // Separate scripts by type
    const externalScripts = scripts.filter(script => script.src);
    const inlineScripts = scripts.filter(script => !script.src);

    // Helper to load a script and wait for it to complete
    const loadScript = (oldScript: HTMLScriptElement): Promise<void> => {
      return new Promise((resolve) => {
        const newScript = document.createElement('script');
        
        // Copy all attributes
        Array.from(oldScript.attributes).forEach(attr => {
          newScript.setAttribute(attr.name, attr.value);
        });
        
        // For external scripts, wait for them to load
        if (oldScript.src) {
          newScript.onload = () => resolve();
          newScript.onerror = () => resolve(); // Continue even if there's an error
        }
        
        // For inline scripts, just set the content
        if (!oldScript.src) {
          newScript.innerHTML = oldScript.innerHTML;
        }
        
        // Replace the script
        oldScript.parentNode?.replaceChild(newScript, oldScript);
        
        // For inline scripts, resolve immediately
        if (!oldScript.src) {
          setTimeout(resolve, 0);
        }
      });
    };

    // Execute scripts in sequence to ensure dependency order
    const executeScripts = async () => {
      // First load all external scripts
      for (const script of externalScripts) {
        await loadScript(script);
      }
      
      // Then execute all inline scripts
      for (const script of inlineScripts) {
        await loadScript(script);
      }
    };
    
    executeScripts().catch(console.error);
  }, [html]);

  return <div ref={containerRef} className={className} />;
} 