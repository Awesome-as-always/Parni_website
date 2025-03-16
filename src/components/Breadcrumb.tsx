import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface BreadcrumbProps {
  path: string[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ path }) => {
  const pathname = usePathname();
  
  // Extract the section from the pathname
  const section = pathname?.split('/').filter(Boolean)[0] || '';
  
  // If no section is found, don't render anything
  if (!section) return null;
  
  // Always show at least the section link
  return (
    <nav className="flex mb-8 text-sm" data-testid="breadcrumb-container">
      {/* Root link */}
      <Link 
        href={`/${section}`}
        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        {section.charAt(0).toUpperCase() + section.slice(1)}
      </Link>
      
      {/* Only show path segments if we have any */}
      {path.length > 0 && path.map((segment, index) => (
        <React.Fragment key={segment}>
          <span className="mx-2 text-gray-400 dark:text-gray-600">/</span>
          {index === path.length - 1 ? (
            <span className="text-gray-900 dark:text-gray-100 font-medium capitalize">
              {segment.replace(/_/g, ' ')}
            </span>
          ) : (
            <Link
              href={`/${section}/${path.slice(0, index + 1).join('/')}`}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 capitalize"
            >
              {segment.replace(/_/g, ' ')}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb; 