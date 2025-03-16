'use client';

import React from 'react';
import ReactDOM from 'react-dom/client';
import dynamic from 'next/dynamic';

// Dynamically import MermaidDiagram with SSR disabled
const MermaidDiagram = dynamic(() => import('./MermaidDiagram'), { 
  ssr: false,
  loading: () => <div className="my-4 p-4 bg-gray-100 dark:bg-gray-800 rounded text-center">Loading diagram...</div>
});

interface SafeContentProps {
  html: string;
  className?: string;
}

/**
 * SafeContent component for rendering HTML content safely
 * 
 * This component handles:
 * 1. Rendering HTML content with dangerouslySetInnerHTML
 * 2. Processing Mermaid diagrams
 * 3. Handling syntax highlighting for code blocks
 */
const SafeContent: React.FC<SafeContentProps> = ({ html, className }) => {
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!contentRef.current) {
      clientLogger.debug('Content ref is not available');
      return;
    }
    
    if (!html) {
      clientLogger.debug('No HTML content provided');
      return;
    }

    try {
      clientLogger.debug('Processing HTML content');
      
      // Process Mermaid diagrams
      const mermaidElements = contentRef.current.querySelectorAll('[data-mermaid]');
      clientLogger.debug(`Found ${mermaidElements.length} mermaid elements`);
      
      const roots: Array<{ root: ReactDOM.Root; container: HTMLElement }> = [];

      mermaidElements.forEach((element, index) => {
        try {
          const chart = decodeURIComponent(element.getAttribute('data-mermaid') || '');
          if (!chart) {
            clientLogger.warn(`Empty chart data for mermaid element ${index}`);
            return;
          }

          const container = document.createElement('div');
          element.replaceWith(container);

          const root = ReactDOM.createRoot(container);
          root.render(<MermaidDiagram chart={chart} />);
          roots.push({ root, container });
          clientLogger.debug(`Processed mermaid element ${index}`);
        } catch (mermaidError) {
          clientLogger.error(`Error processing mermaid element ${index}:`, mermaidError);
        }
      });

      // Apply syntax highlighting to code blocks
      const codeBlocks = contentRef.current.querySelectorAll('pre code');
      clientLogger.debug(`Found ${codeBlocks.length} code blocks`);
      
      if (codeBlocks.length > 0) {
        if (window.Prism) {
          codeBlocks.forEach((block, index) => {
            try {
              window.Prism.highlightElement(block);
              clientLogger.debug(`Highlighted code block ${index}`);
            } catch (prismError) {
              clientLogger.error(`Error highlighting code block ${index}:`, prismError);
            }
          });
        } else {
          clientLogger.warn('Prism is not available for syntax highlighting');
        }
      }

      return () => {
        clientLogger.debug('Cleaning up mermaid roots');
        roots.forEach(({ root }) => {
          try {
            root.unmount();
          } catch (unmountError) {
            clientLogger.error('Error unmounting root:', unmountError);
          }
        });
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      clientLogger.error('Error processing HTML content:', error);
      setError(`Error processing content: ${errorMessage}`);
    }
  }, [html]);

  // If there's an error, display it
  if (error) {
    return (
      <div className={`${className} text-red-500 p-4 border border-red-300 rounded`}>
        <p>Error rendering content:</p>
        <pre>{error}</pre>
      </div>
    );
  }

  // If no HTML content, return empty div
  if (!html) {
    return <div className={className} ref={contentRef} />;
  }

  return (
    <div 
      ref={contentRef}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default SafeContent; 