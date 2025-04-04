import React from 'react';
import { Post } from '@/lib/content';
import PostCard from './PostCard';
import FolderCard from './FolderCard';

interface FolderItem {
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
}

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

interface CardGridProps {
  items: (FolderItem | Post)[];
  section: string;
  getImagePath: (coverImage: CoverImage | string | null | undefined, fallbackImage: string | undefined, section: string, fullSlug: string) => string;
  defaultImage: string;
}

export default function CardGrid({ items, section, getImagePath, defaultImage }: CardGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
      {items.map((item) => {
        if ('posts' in item) { // This is a folder item
          // Get the image path for the folder
          const indexPost = item.indexPost;
          const coverImage = indexPost?.metadata?.coverImage ?? undefined;
          const fallbackImage = indexPost?.metadata?.image ?? defaultImage;
          const imagePath = getImagePath(coverImage, fallbackImage, section, item.fullSlug);
          
          return (
            <div key={item.fullSlug} className="card-wrapper">
              <FolderCard 
                item={item}
                section={section}
                defaultImage={imagePath}
              />
            </div>
          );
        } else { // This is a post
          // Get the image path for the post
          const coverImage = item.metadata?.coverImage ?? undefined;
          const fallbackImage = item.metadata?.image ?? defaultImage;
          // Construct full path using the post's path array if available
          const fullPath = item.path ? item.path.join('/') : item.slug;
          const imagePath = getImagePath(coverImage, fallbackImage, section, fullPath);
          
          return (
            <div key={item.slug} className="card-wrapper">
              <PostCard 
                post={item} 
                section={section}
                showDate={false}
                imagePath={imagePath}
              />
            </div>
          );
        }
      })}
    </div>
  );
} 