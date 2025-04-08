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
    <div className="flex justify-center w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 w-full max-w-[1600px]">
        {items.map((item) => {
          if ('posts' in item) { // This is a folder item
            // Get the image path for the folder
            const indexPost = item.indexPost;
            const coverImage = indexPost?.metadata?.coverImage ?? undefined;
            const fallbackImage = indexPost?.metadata?.image ?? defaultImage;
            const imagePath = getImagePath(coverImage, fallbackImage, section, item.fullSlug);
            
            return (
              <div key={item.fullSlug} className="flex justify-center">
                <div className="card-wrapper w-full max-w-[320px]">
                  <FolderCard 
                    item={item}
                    section={section}
                    defaultImage={imagePath}
                  />
                </div>
              </div>
            );
          } else { // This is a post
            // Get the image path for the post
            const coverImage = item.metadata?.coverImage ?? undefined;
            const fallbackImage = item.metadata?.image ?? defaultImage;
            const imagePath = getImagePath(coverImage, fallbackImage, section, item.slug);
            
            return (
              <div key={item.slug} className="flex justify-center">
                <div className="card-wrapper w-full max-w-[320px]">
                  <PostCard 
                    post={item} 
                    section={section}
                    showDate={false}
                    imagePath={imagePath}
                  />
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
} 