'use client';

import React from 'react';
import Image from 'next/image';
import { YouTubeEmbed, SoundCloudEmbed } from './shared/MediaEmbeds';
import MediaButton from './MediaButton';

interface MediaItem {
  url: string;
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
  const renderSingleMedia = (item: MediaItem) => {
    switch (item.type) {
      case 'video':
        if (item.url.includes('youtu')) {
          return (
            <div className="relative aspect-video">
              <YouTubeEmbed
                url={item.url}
                options={item.options}
              />
            </div>
          );
        }
        return (
          <video
            src={item.url}
            poster={item.posterImage}
            controls={item.options?.controls ?? true}
            autoPlay={item.options?.autoplay}
            muted={item.options?.muted}
            loop={item.options?.loop}
            className={`w-full ${className}`}
          >
            Your browser does not support the video tag.
          </video>
        );

      case 'sound':
        if (item.url.includes('soundcloud') || item.options?.soundType === 'soundcloud') {
          return (
            <div className="w-full">
              <SoundCloudEmbed
                url={item.url}
                options={item.options?.soundOptions}
              />
            </div>
          );
        }
        return (
          <audio
            src={item.url}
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
              src={item.url}
              alt={item.alt || ''}
              fill
              className="object-cover"
              priority={priority}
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
            <div key={`${item.url}-${index}`} className="relative">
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