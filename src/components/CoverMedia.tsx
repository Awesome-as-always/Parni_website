'use client';

import React from 'react';
import Image from 'next/image';
import { YouTubeEmbed, SoundCloudEmbed } from './shared/MediaEmbeds';
import MediaButton from './MediaButton';

interface MediaItem {
  url: string;
  remote_url?: string;
  type: 'image' | 'video' | 'sound';
  alt?: string;
  caption?: string;
  posterImage?: string;
  options?: {
    autoplay?: boolean;
    muted?: boolean;
    loop?: boolean;
    controls?: boolean;
    soundType?: 'soundcloud' | 'direct';
    soundOptions?: {
      autoPlay?: boolean;
      hideRelated?: boolean;
      showComments?: boolean;
      showUser?: boolean;
      showReposts?: boolean;
      visual?: boolean;
    };
  };
}

interface CoverMediaProps {
  media: MediaItem | MediaItem[];
  className?: string;
  priority?: boolean;
}

export default function CoverMedia({ media, className = '', priority = false }: CoverMediaProps) {
  const getMediaUrl = (item: MediaItem) => {
    // Use remote_url if available and we're in production, otherwise fallback to local url
    return process.env.NODE_ENV === 'production' && item.remote_url ? item.remote_url : item.url;
  };

  const renderSingleMedia = (item: MediaItem) => {
    const mediaUrl = getMediaUrl(item);

    switch (item.type) {
      case 'video':
        if (mediaUrl.includes('youtu')) {
          return (
            <div className="relative aspect-video">
              <YouTubeEmbed
                url={mediaUrl}
                options={item.options}
              />
            </div>
          );
        }
        return (
          <video
            src={mediaUrl}
            poster={item.posterImage}
            controls={item.options?.controls ?? true}
            autoPlay={item.options?.autoplay}
            muted={item.options?.muted}
            loop={item.options?.loop}
            playsInline
            className={`w-full ${className}`}
          >
            Your browser does not support the video tag.
          </video>
        );

      case 'sound':
        if (mediaUrl.includes('soundcloud') || item.options?.soundType === 'soundcloud') {
          return (
            <div className="w-full">
              <SoundCloudEmbed
                url={mediaUrl}
                options={item.options?.soundOptions}
              />
            </div>
          );
        }
        return (
          <audio
            src={mediaUrl}
            controls={true}
            className={`w-full ${className}`}
            autoPlay={item.options?.autoplay}
          >
            Your browser does not support the audio element.
          </audio>
        );

      case 'image':
      default:
        return (
          <div className={`relative ${className}`}>
            <Image
              src={mediaUrl}
              alt={item.alt || ''}
              fill
              className="object-cover"
              priority={priority || true} // Cover images should have priority
            />
          </div>
        );
    }
  };

  const renderMedia = () => {
    if (Array.isArray(media)) {
      return (
        <div className="space-y-4">
          {media.map((item, index) => (
            <div key={`${getMediaUrl(item)}-${index}`} className="relative">
              {renderSingleMedia(item)}
              {item.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-sm">
                  {item.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="relative">
        {renderSingleMedia(media)}
        {media.caption && (
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-sm">
            {media.caption}
          </div>
        )}
      </div>
    );
  };

  return renderMedia();
} 