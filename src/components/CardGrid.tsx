import React from 'react';
import { Post } from '@/lib/content';
import PostCard from './PostCard';
import FolderCard from './FolderCard';
import { resolveImagePath } from '@/lib/utils/paths';

interface FolderItem {
  type: 'folder';
  fullSlug: string;
  slug: string;
  posts: Post[];
  indexPost?: Post;
  title?: string;
  name?: string;
}

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

interface CardGridProps {
  items: Array<FolderItem | Post>;
  section: string;
  defaultImage?: string;
}

function isPost(item: FolderItem | Post): item is Post {
  return !('type' in item) && !!item.slug && !!item.metadata;
}

function isFolderItem(item: FolderItem | Post): item is FolderItem {
  return 'type' in item && item.type === 'folder';
}

export default function CardGrid({ items, section, defaultImage }: CardGridProps) {
  // Filter out invalid items
  const validItems = items.filter((item): item is FolderItem | Post => {
    if (!item) return false;
    return isFolderItem(item) || isPost(item);
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {validItems.map((item) => {
        if (isFolderItem(item)) {
          return (
            <FolderCard
              key={item.fullSlug}
              item={item}
              section={section}
              defaultImage={defaultImage}
            />
          );
        } else if (isPost(item)) {
          return (
            <PostCard
              key={item.slug}
              post={item}
              section={section}
            />
          );
        }
        return null;
      })}
    </div>
  );
} 