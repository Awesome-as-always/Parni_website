export type MediaType = 'image' | 'video' | 'sound';

export interface MediaOptions {
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  priority?: boolean;
  quality?: number;
  youtube?: {
    modestBranding?: boolean;
    showRelated?: boolean;
    rel?: number;
  };
  soundcloud?: {
    hideRelated?: boolean;
    showComments?: boolean;
    showUser?: boolean;
    showReposts?: boolean;
    visual?: boolean;
  };
}

export interface MediaConfig {
  url: string;
  type: MediaType;
  alt?: string;
  caption?: string;
  posterImage?: string;
  options?: MediaOptions;
}

export interface MediaProps extends MediaConfig {
  className?: string;
  onLoad?: () => void;
  onError?: () => void;
} 