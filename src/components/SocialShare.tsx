// src/components/SocialShare.tsx
"use client";

import React, { useEffect, useState, useRef, KeyboardEvent } from 'react';
import { FaTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink } from 'react-icons/fa';
import { SiBluesky, SiMedium, SiSubstack } from 'react-icons/si';
import { TbBrandThreads } from 'react-icons/tb';
import { RiTwitterXFill } from 'react-icons/ri';
import { IconType } from 'react-icons';
import { FiShare2 } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

export interface SocialShareProps {
  title: string;
  description?: string;
  tags?: string[];
  shareBlurbs?: {
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    medium?: string;
    substack?: string;
  };
  isAlwaysVisible?: boolean;
  isCircular?: boolean;
  isCompact?: boolean;
}

type SharePlatformName = 'twitter' | 'facebook' | 'linkedin' | 'whatsapp' | 'threads' | 'bluesky' | 'copyLink' | 'medium' | 'substack';

interface SharePlatform {
  name: SharePlatformName;
  icon: IconType;
  label: string;
  bgColor: string;
  textColor: string;
  requiresCtrl?: boolean;
  getShareUrl?: (url: string, title: string, description?: string, tags?: string[]) => string;
}

const SocialShare = ({
  title,
  description = '',
  tags = [],
  shareBlurbs = {},
  isAlwaysVisible = false,
  isCircular = true,
  isCompact = false
}: SocialShareProps) => {
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipText, setTooltipText] = useState('Link copied!');
  const [isHovering, setIsHovering] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isCtrlPressed, setIsCtrlPressed] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const shareButtonRef = useRef<HTMLDivElement>(null);
  
  // Show menu based on isAlwaysVisible prop or hover/expanded state or on mobile when expanded
  const showMenu = isAlwaysVisible || isExpanded || (isHovering && !isMobile);
  
  useEffect(() => {
    // Set the URL and check mobile state
    setCurrentUrl(window.location.href);
    setIsMobile(window.innerWidth < 768);
    
    // Listen for window resize to update mobile state
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Detect if user is on Mac
    setIsMac(/Mac|iPod|iPhone|iPad/.test(navigator.platform));

    // Add keyboard event listeners for Ctrl/Cmd key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' || (isMac && e.key === 'Meta')) {
        setIsCtrlPressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control' || (isMac && e.key === 'Meta')) {
        setIsCtrlPressed(false);
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('keydown', handleKeyDown as any);
    document.addEventListener('keyup', handleKeyUp as any);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('keydown', handleKeyDown as any);
      document.removeEventListener('keyup', handleKeyUp as any);
    };
  }, [isMac]);

  const handleCopyLink = (e: React.MouseEvent) => {
    // Restrict event handling to this component only
    e.preventDefault();
    
    if (navigator.clipboard && currentUrl) {
      navigator.clipboard.writeText(currentUrl);
      toast(`Link copied!`);
      setTooltipText(`Link copied!`);
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2000);
    }
  };

  // Regular platforms always shown
  const mainPlatforms: SharePlatform[] = [
    {
      name: 'copyLink',
      icon: FaLink,
      label: 'Copy Link',
      bgColor: 'bg-gray-600',
      textColor: 'text-white'
    },
    {
      name: 'twitter',
      icon: RiTwitterXFill,
      label: 'Twitter',
      bgColor: 'bg-black',
      textColor: 'text-white',
      getShareUrl: (url, title, description) => {
        const text = description ? `${title}\n\n${description}` : title;
        return `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
      }
    },
    {
      name: 'facebook',
      icon: FaFacebook,
      label: 'Facebook',
      bgColor: 'bg-[#4267B2]',
      textColor: 'text-white',
      getShareUrl: (url) => {
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      }
    },
    {
      name: 'linkedin',
      icon: FaLinkedin,
      label: 'LinkedIn',
      bgColor: 'bg-[#0077B5]',
      textColor: 'text-white',
      getShareUrl: (url, title, description) => {
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
      }
    },
    {
      name: 'whatsapp',
      icon: FaWhatsapp,
      label: 'WhatsApp',
      bgColor: 'bg-[#25D366]',
      textColor: 'text-white',
      getShareUrl: (url, title) => {
        return `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
      }
    },
    {
      name: 'threads',
      icon: TbBrandThreads,
      label: 'Threads',
      bgColor: 'bg-black',
      textColor: 'text-white',
      getShareUrl: (url) => {
        return `https://www.threads.net/share?url=${encodeURIComponent(url)}`;
      }
    },
    {
      name: 'bluesky',
      icon: SiBluesky,
      label: 'Bluesky',
      bgColor: 'bg-[#1DA1F2]',
      textColor: 'text-white',
      getShareUrl: (url, title) => {
        return `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${url}`)}`;
      }
    }
  ];

  // Ctrl-only platforms (shown only when Ctrl is pressed)
  const ctrlPlatforms: SharePlatform[] = [
    {
      name: 'medium',
      icon: SiMedium,
      label: 'Medium',
      bgColor: 'bg-black',
      textColor: 'text-white',
      requiresCtrl: true,
      getShareUrl: (url, title) => {
        return `https://medium.com/new-story?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
      }
    },
    {
      name: 'substack',
      icon: SiSubstack,
      label: 'Substack',
      bgColor: 'bg-[#FF6719]',
      textColor: 'text-white',
      requiresCtrl: true,
      getShareUrl: (url, title, description) => {
        const text = description ? `${title}\n\n${description}` : title;
        return `https://substack.com/publish?text=${encodeURIComponent(text + '\n\n' + url)}`;
      }
    }
  ];
  
  // Combine platforms based on ctrl state
  const allPlatforms = isCtrlPressed 
    ? [...mainPlatforms, ...ctrlPlatforms]
    : mainPlatforms;

  // Limit to fewer platforms on mobile but still include the most popular ones
  const mobilePlatforms = ['copyLink', 'twitter', 'facebook', 'linkedin', 'whatsapp', 'threads'];
  
  // Filter platforms based on mobile status
  const displayPlatforms = isMobile 
    ? allPlatforms.filter(p => mobilePlatforms.includes(p.name))
    : allPlatforms;

  const handleShareButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <div 
      ref={shareButtonRef}
      className={`inline-block relative ${isMobile ? 'mobile-share-visible' : ''}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      style={{ opacity: 1, transform: 'scale(1)', pointerEvents: 'auto' }}
    >
      {/* Main share button */}
      <button
        onClick={handleShareButtonClick}
        className={`${
          isCircular 
            ? `rounded-full ${isCompact ? 'w-8 h-8' : 'w-12 h-12'} flex items-center justify-center` 
            : 'px-3 py-2 rounded-lg flex items-center gap-2'
        } bg-white dark:bg-gray-800 text-gray-700 dark:text-white border border-gray-200 dark:border-gray-700 shadow-md hover:bg-blue-50 dark:hover:bg-gray-700 relative z-10 ${
          isCompact ? 'scale-90' : ''
        }`}
        aria-label="Share content"
      >
        <FiShare2 className={isCompact ? "w-4 h-4" : "w-6 h-6"} />
      </button>

      {isCircular ? (
        /* Circular menu - NO OVERLAY */
        <div className={`
          absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
          ${isCompact ? 'w-[180px] h-[180px]' : 'w-[240px] h-[240px]'} rounded-full 
          transition-all duration-300 ease-in-out
          ${showMenu ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
          z-[9999]
        `}>
          {/* Platform buttons arranged in a circle */}
          {displayPlatforms.map((platform, index) => {
            // Calculate position
            // For many buttons, arrange in a perfect circle
            const numPlatforms = displayPlatforms.length;
            // Full circle (360 degrees), evenly spaced
            const angle = ((index * (360 / numPlatforms)) * Math.PI) / 180;
            
            // Reduced radius to bring icons closer to center but avoid overlap
            const radius = isCompact ? 50 : 70;
            
            // Calculate position
            const centerPoint = isCompact ? 90 : 120; // Center point (half of width/height)
            const left = Math.cos(angle) * radius + centerPoint; 
            const top = Math.sin(angle) * radius + centerPoint;
            
            return (
              <div 
                key={platform.name}
                style={{
                  position: 'absolute',
                  left: `${left - 15}px`, // Adjust for button size (30/2)
                  top: `${top - 15}px`,   // Adjust for button size (30/2)
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: showMenu ? 'scale(1)' : 'scale(0)',
                  opacity: showMenu ? 1 : 0,
                  zIndex: 9999
                }}
                className={platform.requiresCtrl && !isCtrlPressed ? 'opacity-40' : ''}
              >
                {platform.name === 'copyLink' ? (
                  <button
                    onClick={handleCopyLink}
                    className={`
                      ${isCompact ? 'w-8 h-8' : 'w-10 h-10'} rounded-full shadow-lg
                      flex items-center justify-center
                      ${platform.bgColor} ${platform.textColor}
                      hover:opacity-90 transform hover:scale-110
                      transition-all duration-200
                      ${platform.requiresCtrl && !isCtrlPressed ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                    title={platform.requiresCtrl ? `Press ${isMac ? 'Cmd' : 'Ctrl'} for ${platform.label}` : platform.label}
                    disabled={platform.requiresCtrl && !isCtrlPressed}
                  >
                    <platform.icon className={isCompact ? "w-4 h-4" : "w-5 h-5"} />
                  </button>
                ) : (
                  <a
                    href={platform.getShareUrl?.(currentUrl, title, description, tags)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      ${isCompact ? 'w-8 h-8' : 'w-10 h-10'} rounded-full shadow-lg
                      flex items-center justify-center
                      ${platform.bgColor} ${platform.textColor}
                      hover:opacity-90 transform hover:scale-110
                      transition-all duration-200
                      ${platform.requiresCtrl && !isCtrlPressed ? 'opacity-50 pointer-events-none' : ''}
                    `}
                    title={platform.requiresCtrl ? `Press ${isMac ? 'Cmd' : 'Ctrl'} for ${platform.label}` : platform.label}
                    onClick={(e) => {
                      if (platform.requiresCtrl && !isCtrlPressed) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <platform.icon className={isCompact ? "w-4 h-4" : "w-5 h-5"} />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Simple dropdown menu for non-circular */
        <div className={`
          absolute top-full right-0 mt-2 
          bg-white dark:bg-gray-800 
          rounded-lg shadow-xl
          border border-gray-200 dark:border-gray-700
          transition-all duration-200 
          z-[9999]
          ${showMenu ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
          w-48
        `}>
          {displayPlatforms.map((platform) => (
            <div key={platform.name} className="p-2">
              {platform.name === 'copyLink' ? (
                <button
                  onClick={handleCopyLink}
                  className={`
                    flex items-center w-full px-3 py-2 rounded-md 
                    ${platform.bgColor} ${platform.textColor}
                    hover:opacity-90 disabled:opacity-50
                    ${platform.requiresCtrl && !isCtrlPressed ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  disabled={platform.requiresCtrl && !isCtrlPressed}
                >
                  <platform.icon className="w-5 h-5 mr-2" />
                  <span className="text-sm">{platform.label}</span>
                  {platform.requiresCtrl && <span className="ml-auto text-xs">{isMac ? 'Cmd' : 'Ctrl'}</span>}
                </button>
              ) : (
                <a
                  href={platform.getShareUrl?.(currentUrl, title, description, tags)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`
                    flex items-center w-full px-3 py-2 rounded-md
                    ${platform.bgColor} ${platform.textColor}
                    hover:opacity-90
                    ${platform.requiresCtrl && !isCtrlPressed ? 'opacity-50 pointer-events-none' : ''}
                  `}
                  onClick={(e) => {
                    if (platform.requiresCtrl && !isCtrlPressed) {
                      e.preventDefault();
                    }
                  }}
                >
                  <platform.icon className="w-5 h-5 mr-2" />
                  <span className="text-sm">{platform.label}</span>
                  {platform.requiresCtrl && <span className="ml-auto text-xs">{isMac ? 'Cmd' : 'Ctrl'}</span>}
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tooltip for copy success */}
      {showTooltip && (
        <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-black text-white text-sm rounded-md z-[9999]">
          {tooltipText}
        </div>
      )}
    </div>
  );
};

export default SocialShare;