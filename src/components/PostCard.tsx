'use client';

import React from 'react';
import Link from 'next/link';
import SafeImage from './SafeImage';
import { formatDate } from '@/lib/utils/dates';
import SocialShare from './SocialShare';
import { Post } from '@/lib/content';
import { DEFAULT_IMAGES } from '@/lib/constants';
import { markdownToHtml } from '@/lib/content/markdown';

interface CoverImage {
  url: string;
  alt?: string;
  caption?: string;
}

interface PostCardProps {
  post: Post;
  section: string;
  showDate?: boolean;
  imagePath: string | null;
  priority?: boolean;
}

export default function PostCard({ post, section, showDate = true, imagePath, priority = false }: PostCardProps) {
  const [excerptHtml, setExcerptHtml] = React.useState<string>('');
  const title = post.metadata.title;
  const excerpt = post.excerpt || post.metadata.description;
  const date = post.metadata.date;
  
  // Get the alt text from coverImage if it's an object, otherwise use the title
  const coverImage = post.metadata.coverImage;
  const imageAlt = typeof coverImage === 'object' ? coverImage.alt : title;

  React.useEffect(() => {
    if (excerpt) {
      markdownToHtml(excerpt).then(html => {
        setExcerptHtml(html);
      });
    }
  }, [excerpt]);

  return (
    <div className="post-card w-full h-full relative group">
      <Link href={`/${post.slug}`} className="block h-full">
        <div className="post-card-image-container">
          <SafeImage 
            src={imagePath}
            alt={imageAlt || 'Post image'}
            width={300}
            height={200}
            className="post-card-image"
            priority={priority}
          />
        </div>
        <div className="post-card-content">
          <h3 className="post-card-title">{title}</h3>
          {excerptHtml && (
            <div 
              className="post-card-description"
              dangerouslySetInnerHTML={{ __html: excerptHtml }}
            />
          )}
          {showDate && date && (
            <div className="post-card-date">
              {formatDate(date)}
            </div>
          )}
        </div>
      </Link>
      
      <div className="card-share-button">
        <SocialShare
          title={title}
          description={excerpt}
          tags={post.metadata.tags}
          isCircular={true}
          isCompact={true}
        />
      </div>
    </div>
  );
} 