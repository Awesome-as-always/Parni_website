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
  getImagePath: (coverImage: CoverImage | string | undefined, fallbackImage: string | undefined, section: string, fullSlug: string) => string;
  defaultImage: string;
}

export default function CardGrid({ items, section, getImagePath, defaultImage }: CardGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
      {items.map((item) => {
        if ('posts' in item) { // This is a folder item
          return (
            <div key={item.fullSlug} className="card-wrapper">
              <FolderCard 
                item={item}
                section={section}
                defaultImage={defaultImage}
                getImagePath={getImagePath}
              />
            </div>
          );
        } else { // This is a post
          return (
            <div key={item.slug} className="card-wrapper">
              <PostCard 
                post={item} 
                section={section}
                showDate={false}
              />
            </div>
          );
        }
      })}
    </div>
  );
} 