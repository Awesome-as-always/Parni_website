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

const SafeContent: React.FC<SafeContentProps> = ({ html, className }) => {
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!contentRef.current) return;

    const mermaidElements = contentRef.current.querySelectorAll('[data-mermaid]');
    const roots: Array<{ root: ReactDOM.Root; container: HTMLElement }> = [];

    mermaidElements.forEach((element) => {
      const chart = decodeURIComponent(element.getAttribute('data-mermaid') || '');
      if (!chart) return;

      const container = document.createElement('div');
      element.replaceWith(container);

      const root = ReactDOM.createRoot(container);
      root.render(<MermaidDiagram chart={chart} />);
      roots.push({ root, container });
    });

    return () => {
      roots.forEach(({ root }) => root.unmount());
    };
  }, [html]);

  return (
    <div 
      ref={contentRef}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default SafeContent; 