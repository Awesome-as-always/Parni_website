'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface BreadcrumbProps {
  path: string[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ path }) => {
  const pathname = usePathname();
  
  // Get the section from the pathname
  const section = pathname?.split('/')[1];
  
  // If no section is found, don't render anything
  if (!section) return null;
  
  return (
    <div className="breadcrumb-container">
      <nav className="breadcrumb-nav">
        <Link 
          href={`/${section}`}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          {section.charAt(0).toUpperCase() + section.slice(1)}
        </Link>
        
        {path.length > 0 && path.map((segment, index) => (
          <React.Fragment key={segment}>
            <span className="mx-2 text-gray-400 dark:text-gray-600">/</span>
            {index === path.length - 1 ? (
              <span className="text-gray-800 dark:text-gray-200">
                {segment}
              </span>
            ) : (
              <Link
                href={`/${section}/${path.slice(0, index + 1).join('/')}`}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                {segment}
              </Link>
            )}
          </React.Fragment>
        ))}
      </nav>
    </div>
  );
};

export default Breadcrumb; 