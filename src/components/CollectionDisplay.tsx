import React from 'react';
import { Post } from '@/lib/content';
import { CombinedItem } from '@/lib/content/collectionUtils';
import { CoverImage } from '@/lib/imageUtils';
import Breadcrumb from './Breadcrumb';
import SafeHTML from './SafeHTML';
import CardGrid from './CardGrid';
import { DEFAULT_IMAGES } from '@/lib/constants';

// Define the structure for breadcrumb items if not already globally available
interface BreadcrumbItem {
  name: string;
  href: string;
}

interface CollectionDisplayProps {
  indexPost?: Post | null; // The index post for the collection (optional intro content)
  items: CombinedItem[]; // The items (folders/posts) to display in the grid
  section: string; // Current section context (e.g., for image resolution)
  breadcrumbPath: BreadcrumbItem[]; // Path for the Breadcrumb component
  defaultImage?: string; // Default image for grid items (optional, defaults to collection default)
  getImagePath: (
    imageSource: CoverImage | string | null | undefined,
    fallbackImage: string | null | undefined,
    section: string,
    fullSlug: string
  ) => string;
}

const CollectionDisplay: React.FC<CollectionDisplayProps> = ({
  indexPost,
  items,
  section,
  breadcrumbPath,
  defaultImage = DEFAULT_IMAGES.collection, // Provide a default
  getImagePath
}) => {
  // Check if this is an index post and if it has actual content
  const isIndex = indexPost?.isIndex || false;
  const hasIndexContent = indexPost?.html && indexPost.html.trim() !== '';

  return (
    <div className="max-w-[1600px] mx-auto px-1 sm:px-6 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Render Breadcrumbs */}
      <div className="breadcrumb-container">
        <Breadcrumb path={breadcrumbPath} />
      </div>

      {/* Render Optional Index Post Content */}
      {hasIndexContent && (
        <div className="prose-sm md:prose-base max-w-full mx-auto dark:prose-invert mt-6 p-4 md:p-6 bg-gray-50 dark:bg-gray-800 rounded-lg shadow-sm">
          {/* Only show title if it's not an index page */}
          {indexPost.metadata.title && !isIndex && (
            <h1 className="text-3xl md:text-4xl font-bold mb-6 font-display">{indexPost.metadata.title}</h1>
          )}
          <SafeHTML html={indexPost.html} />
        </div>
      )}

      {/* Render Card Grid with consistent spacing */}
      <div className={`mt-${hasIndexContent ? '8' : '0'}`}>
        {items.length > 0 ? (
          <div className={`flex justify-center ${items.length === 1 ? 'max-w-[300px] mx-auto' : ''}`}>
            <CardGrid
              items={items}
              section={section}
              getImagePath={getImagePath}
              defaultImage={defaultImage}
            />
          </div>
        ) : (
          // Optional: Render a message if there are no items to display
          <div className="text-center text-gray-600 dark:text-gray-300 mt-8">
            No items found in this collection.
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionDisplay; 