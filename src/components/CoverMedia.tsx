'use client';

import React from 'react';
import Image from 'next/image';
import { YouTubeEmbed, SoundCloudEmbed } from './shared/MediaEmbeds';
import MediaButton from './MediaButton';

interface CoverMediaProps {
  media: {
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
  };
  className?: string;
  priority?: boolean;
}

export default function CoverMedia({ media, className = '', priority = false }: CoverMediaProps) {
  const renderMedia = () => {
    switch (media.type) {
      case 'video':
        if (media.url.includes('youtu')) {
          return (
            <div className="relative aspect-video">
              <YouTubeEmbed
                url={media.url}
                options={media.options}
              />
            </div>
          );
        }
        return (
          <video
            src={media.url}
            poster={media.posterImage}
            controls={media.options?.controls ?? true}
            autoPlay={media.options?.autoplay}
            muted={media.options?.muted}
            loop={media.options?.loop}
            className={`w-full ${className}`}
          >
            Your browser does not support the video tag.
          </video>
        );

      case 'sound':
        if (media.url.includes('soundcloud') || media.options?.soundType === 'soundcloud') {
          return (
            <div className="w-full">
              <SoundCloudEmbed
                url={media.url}
                options={media.options?.soundOptions}
              />
            </div>
          );
        }
        return (
          <audio
            src={media.url}
            controls={true}
            className={`w-full ${className}`}
            autoPlay={media.options?.autoplay}
          >
            Your browser does not support the audio element.
          </audio>
        );

      case 'image':
      default:
        return (
          <div className={`relative ${className}`}>
            <Image
              src={media.url}
              alt={media.alt || ''}
              fill
              className="object-cover"
              priority={priority}
            />
          </div>
        );
    }
  };

  return (
    <div className="relative">
      {renderMedia()}
      {media.caption && (
        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-sm">
          {media.caption}
        </div>
      )}
    </div>
  );
} 