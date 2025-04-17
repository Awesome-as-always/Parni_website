'use client';

import Image from 'next/image';
import { useState } from 'react';
import { MediaProps } from '@/lib/types/media';

export default function MediaImage({ 
  url,
  alt,
  caption,
  className = '',
  options = {},
  onLoad,
  onError
}: MediaProps) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (error) {
    return null;
  }

  const handleLoad = () => {
    setLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setError(true);
    onError?.();
  };

  return (
    <div className={`relative ${className}`}>
      <Image
        src={url}
        alt={alt || ''}
        width={1200}
        height={800}
        className={`w-full h-auto object-contain ${
          loaded ? 'opacity-100' : 'opacity-0'
        } transition-opacity duration-300`}
        priority={options.priority}
        quality={options.quality || 95}
        onError={handleError}
        onLoad={handleLoad}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
      />
      {/* {caption && (
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400 italic">
          {caption}
        </div>
      )} */}
    </div>
  );
} 