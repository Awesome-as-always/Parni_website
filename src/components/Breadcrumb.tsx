'use client';

import React from 'react';
import Link from 'next/link';
// Removed unused usePathname
// import { usePathname } from 'next/navigation';

// Update the BreadcrumbProps interface to accept the new structure
interface BreadcrumbItem {
  name: string;
  href?: string; // Allow href to be optional
}

interface BreadcrumbProps {
  path: BreadcrumbItem[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ path }) => {
  // No need to use pathname here if path provides full info
  // const pathname = usePathname();
  // const section = pathname?.split('/').filter(Boolean)[0] || '';
  // if (!section) return null;

  // Check if the path array is empty
  if (!path || path.length === 0) {
    return null; // Don't render if no path items are provided
  }

  return (
    <nav aria-label="Breadcrumb" className="breadcrumb-nav text-sm font-medium text-gray-500 dark:text-gray-400">
      <ol className="list-none p-0 inline-flex space-x-2 flex-wrap"> {/* Added flex-wrap for responsiveness */}
        {path.map((item, index) => {
          // Use a more robust key combining href/name and index
          const key = `${item.name || 'item'}-${index}`;
          const isLast = index === path.length - 1;

          return (
            <li key={key} className="flex items-center">
              {index > 0 && (
                <span className="mx-2 text-gray-400 dark:text-gray-500" aria-hidden="true">/</span>
              )}
              {isLast || typeof item.href !== 'string' || !item.href ? (
                // Render as text if it's the last item OR if href is not a valid, non-empty string
                <span
                  className={`${isLast ? 'text-gray-700 dark:text-gray-200 font-semibold' : ''} capitalize`}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.name || ''} {/* Ensure name is displayed */}
                </span>
              ) : (
                // Render as a link only if it's not the last item AND href is a non-empty string
                <Link
                  href={item.href} // We know item.href is a string here
                  className="hover:text-gray-700 dark:hover:text-gray-300 capitalize"
                >
                  {item.name || ''} {/* Ensure name is displayed */}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb; 