import React from 'react';
import { Post } from '@/lib/content';
import Link from 'next/link';
import SafeImage from './SafeImage';
import PostCard from './PostCard';
import SocialShare from './SocialShare';

interface FolderItem {
  slug: string;
  fullSlug: string;
  posts: Post[];
  indexPost?: Post;
}

interface CardGridProps {
  items: (FolderItem | Post)[];
  section: string;
  getImagePath: (imagePath: string | undefined, section: string, fullSlug: string) => string;
  defaultImage: string;
}

export default function CardGrid({ items, section, getImagePath, defaultImage }: CardGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 justify-items-center">
      {items.map((item) => {
        if ('posts' in item) { // This is a folder item
          const folderTitle = item.indexPost?.metadata.title || 
            item.slug.charAt(0).toUpperCase() + item.slug.slice(1).replace(/-/g, ' ');
          
          const postCount = item.posts.length;
          const folderExcerpt = item.indexPost?.excerpt?.replace(/<[^>]*>/g, '') || 
            item.indexPost?.metadata.description;
          
          const imagePath = item.indexPost?.metadata.image 
            ? getImagePath(
                item.indexPost.metadata.image, 
                section,
                item.indexPost.slug
              )
            : defaultImage;
          
          return (
            <div key={item.fullSlug} className="card-wrapper">
              <div className="folder-card folder-card-stacked w-full relative group">
                <Link href={`/${item.fullSlug}`}>
                  <div className="folder-card-image-container">
                    <div className="folder-card-stack-effect"></div>
                    <SafeImage 
                      src={imagePath}
                      alt={folderTitle || 'Collection image'}
                      width={300}
                      height={200}
                      className="folder-card-image"
                    />
                  </div>
                  <div className="folder-card-content">
                    <h3 className="folder-card-title">{folderTitle}</h3>
                    {folderExcerpt && (
                      <p className="folder-card-description">{folderExcerpt}</p>
                    )}
                    <div className="folder-card-action">
                      <span>Browse {postCount} {postCount === 1 ? 'post' : 'posts'}</span>
                      <span className="folder-card-arrow">→</span>
                    </div>
                  </div>
                </Link>
                <div className="card-share-button">
                  <SocialShare
                    title={folderTitle}
                    description={folderExcerpt}
                    tags={item.indexPost?.metadata.tags}
                    isCircular={true}
                    isCompact={true}
                  />
                </div>
              </div>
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