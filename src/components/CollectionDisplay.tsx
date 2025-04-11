import React from 'react';
import { Post } from '@/lib/content';
import { CombinedItem } from '@/lib/content/collectionUtils';
import { resolveImagePath } from '@/lib/imageUtils';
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
  getImagePath: typeof resolveImagePath; // Function to resolve image paths
  defaultImage?: string; // Default image for grid items (optional, defaults to collection default)
  // Add any other common props needed, e.g., styling classes
}

const CollectionDisplay: React.FC<CollectionDisplayProps> = ({
  indexPost,
  items,
  section,
  breadcrumbPath,
  getImagePath,
  defaultImage = DEFAULT_IMAGES.collection, // Provide a default
}) => {
  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Render Breadcrumbs */}
      <div className="mb-6">
        <Breadcrumb path={breadcrumbPath} />
      </div>

      {/* Render Optional Index Post Content */}
      {indexPost && indexPost.html && (
        <div className="prose-sm md:prose-base max-w-4xl mx-auto dark:prose-invert mb-8 p-4 md:p-6 bg-gray-50 dark:bg-gray-800 rounded-lg shadow-sm">
          {/* Optionally render indexPost.metadata.title here */}
          {/* <h1 className="text-2xl font-bold mb-4">{indexPost.metadata.title}</h1> */}
          <SafeHTML html={indexPost.html} />
        </div>
      )}

      {/* Render Card Grid */}
      {items.length > 0 ? (
          <div className="flex justify-center">
            <CardGrid
              items={items}
              section={section} // Pass section context
              getImagePath={getImagePath} // Pass image resolver
              defaultImage={defaultImage} // Pass default image
            />
          </div>
        ) : (
          // Optional: Render a message if there are no items to display
          <div className="text-center text-gray-600 dark:text-gray-300 mt-8">
            No items found in this collection.
          </div>
        )
      }
    </div>
  );
};

export default CollectionDisplay; 