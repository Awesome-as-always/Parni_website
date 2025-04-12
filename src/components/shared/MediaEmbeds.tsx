'use client';

import React from 'react';

interface YouTubeEmbedProps {
  url: string;
  options?: {
    autoplay?: boolean;
    muted?: boolean;
    loop?: boolean;
    controls?: boolean;
  };
}

interface SoundCloudEmbedProps {
  url: string;
  options?: {
    autoPlay?: boolean;
    hideRelated?: boolean;
    showComments?: boolean;
    showUser?: boolean;
    showReposts?: boolean;
    visual?: boolean;
  };
}

export function YouTubeEmbed({ url, options = {} }: YouTubeEmbedProps) {
  // Extract video ID from YouTube URL
  const getYouTubeId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
    return match ? match[1] : '';
  };

  const videoId = getYouTubeId(url);
  const { autoplay = false, muted = true, loop = false, controls = true } = options;

  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
    loop: loop ? '1' : '0',
    controls: controls ? '1' : '0',
    rel: '0',
    modestbranding: '1'
  });

  if (loop) {
    params.append('playlist', videoId);
  }

  return (
    <iframe
      src={`https://www.youtube.com/embed/${videoId}?${params.toString()}`}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      className="absolute inset-0 w-full h-full"
    />
  );
}

export function SoundCloudEmbed({ url, options = {} }: SoundCloudEmbedProps) {
  const {
    autoPlay = false,
    hideRelated = true,
    showComments = false,
    showUser = true,
    showReposts = false,
    visual = true
  } = options;

  const params = new URLSearchParams({
    url,
    auto_play: autoPlay ? 'true' : 'false',
    hide_related: hideRelated ? 'true' : 'false',
    show_comments: showComments ? 'true' : 'false',
    show_user: showUser ? 'true' : 'false',
    show_reposts: showReposts ? 'true' : 'false',
    visual: visual ? 'true' : 'false'
  });

  return (
    <iframe
      src={`https://w.soundcloud.com/player/?${params.toString()}`}
      className="w-full"
      height={visual ? '300' : '166'}
      scrolling="no"
      frameBorder="no"
      allow="autoplay"
    />
  );
} 