'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

/**
 * A server-compatible image component that provides fallbacks
 * without requiring client-side state
 */
export default function SafeImage({ 
  src, 
  alt, 
  width = 300, 
  height = 200, 
  className = '',
  priority = false
}: SafeImageProps) {
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  
  // Log the image path for debugging
  useEffect(() => {
    console.log(`SafeImage rendering with src: ${src}`);
    
    // Try to fetch the image to see if it exists
    fetch(src)
      .then(response => {
        if (!response.ok) {
          console.error(`Image fetch failed: ${src} (${response.status})`);
          setError(`Failed to load image: ${src} (${response.status})`);
        } else {
          console.log(`Image fetch successful: ${src}`);
        }
      })
      .catch(err => {
        console.error(`Image fetch error: ${src}`, err);
        setError(`Failed to load image: ${src} (${err.message})`);
      });
  }, [src]);
  
  return (
    <div className="safe-image-container">
      <div className={`image-container ${className}`}>
        {/* Placeholder shown behind the actual image */}
        <div className="image-placeholder" style={{ width, height }}>
          <svg 
            className="w-12 h-12 text-gray-400" 
            fill="currentColor" 
            viewBox="0 0 20 20" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              fillRule="evenodd" 
              d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" 
              clipRule="evenodd" 
            />
          </svg>
        </div>
        
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={`safe-image ${loaded ? 'loaded' : 'not-loaded'}`}
          priority={priority}
          onError={(e) => {
            console.error(`Image load error: ${src}`, e);
            setError(`Failed to load image: ${src}`);
          }}
          onLoad={() => {
            console.log(`Image loaded successfully: ${src}`);
            setLoaded(true);
          }}
        />
      </div>
      
      {error && (
        <div className="image-debug-info">
          <p className="error-message">{error}</p>
          <details>
            <summary>Debug Info</summary>
            <p>Image path: {src}</p>
          </details>
        </div>
      )}
    </div>
  );
} 