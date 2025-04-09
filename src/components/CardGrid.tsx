import React from 'react';
import { Post } from '@/lib/content';
import PostCard from './PostCard';
import FolderCard from './FolderCard';
import { CoverImage } from '@/lib/imageUtils';

interface FolderItem {
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
}

interface CardGridProps {
  items: (FolderItem | Post)[];
  section: string;
  getImagePath: (
    imageSource: CoverImage | string | null | undefined,
    fallbackImage: string | null | undefined,
    section: string,
    fullSlug: string
  ) => string;
  defaultImage: string;
}

export default function CardGrid({ items, section, getImagePath, defaultImage }: CardGridProps) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center">
        {items.map((item) => {
          if ('posts' in item) { // This is a folder item
            const indexPost = item.indexPost;
            const coverImage = indexPost?.metadata?.coverImage ?? undefined;
            const fallbackImage = indexPost?.metadata?.image ?? defaultImage;
            const imagePath = getImagePath(coverImage, fallbackImage, section, item.fullSlug);
            
            return (
              <div key={item.fullSlug} className="w-full max-w-[300px]">
                <FolderCard 
                  item={item}
                  section={section}
                  defaultImage={imagePath}
                />
              </div>
            );
          } else { // This is a post
            const coverImage = item.metadata?.coverImage ?? undefined;
            const fallbackImage = item.metadata?.image ?? defaultImage;
            const imagePath = getImagePath(coverImage, fallbackImage, section, item.slug);
            
            return (
              <div key={item.slug} className="w-full max-w-[300px]">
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
    </div>
  );
} 