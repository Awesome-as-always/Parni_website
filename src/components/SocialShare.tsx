// src/components/SocialShare.tsx
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { FaTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink, FaShare } from 'react-icons/fa';
import { SiBluesky } from 'react-icons/si';
import { TbBrandThreads } from 'react-icons/tb';
import { RiTwitterXFill } from 'react-icons/ri';
import { IconType } from 'react-icons';

interface SocialShareProps {
  title: string;
  description?: string;
  tags?: string[];
  shareBlurbs?: {
    facebook?: string;
    linkedin?: string;
    twitter?: string;
  };
}

type SharePlatformName = 'twitter' | 'facebook' | 'linkedin' | 'whatsapp' | 'threads' | 'bluesky' | 'copyLink';

interface SharePlatform {
  name: SharePlatformName;
  icon: IconType;
  label: string;
  bgColor: string;
  textColor: string;
  getShareUrl?: (url: string, title: string, description?: string, tags?: string[]) => string;
}

const SocialShare: React.FC<SocialShareProps> = ({ 
  title, 
  description = '', 
  tags = [],
  shareBlurbs = {} 
}) => {
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipText, setTooltipText] = useState('Link copied!');
  const [isHovering, setIsHovering] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [windowWidth, setWindowWidth] = useState<number>(0);
  const [isMobile, setIsMobile] = useState(false);
  const shareButtonRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Only set the URL on the client side
    setCurrentUrl(window.location.href);
    
    // Set initial window width and check if mobile
    const checkWindowSize = () => {
      setWindowWidth(window.innerWidth);
      setIsMobile(window.innerWidth < 768);
    };
    
    checkWindowSize();
    
    // Update window width on resize
    window.addEventListener('resize', checkWindowSize);
    
    // Listen for toggle event from mobile nav
    const handleToggleSocialShare = () => {
      setIsExpanded(!isExpanded);
    };
    
    window.addEventListener('toggle-social-share', handleToggleSocialShare);
    
    return () => {
      window.removeEventListener('resize', checkWindowSize);
      window.removeEventListener('toggle-social-share', handleToggleSocialShare);
    };
  }, [isExpanded]);

  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.clipboard && currentUrl) {
      // Check if Ctrl/Cmd key is pressed and we have a platform-specific blurb
      if (e.ctrlKey || e.metaKey) {
        // Default to LinkedIn blurb if available, otherwise use description
        const blurb = shareBlurbs.linkedin || description;
        navigator.clipboard.writeText(`${blurb}\n\n${currentUrl}`);
        setTooltipText('Link and blurb copied!');
      } else {
        navigator.clipboard.writeText(currentUrl);
        setTooltipText('Link copied!');
      }
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 2000);
    }
  };

  // Limit to fewer platforms on mobile
  const mobilePlatforms = ['copyLink', 'twitter', 'facebook', 'linkedin'];
  
  const sharePlatforms: SharePlatform[] = [
    {
      name: 'copyLink',
      icon: FaLink,
      label: 'Copy Link (Ctrl+Click for blurb)',
      bgColor: 'bg-gray-600',
      textColor: 'text-white'
    },
    {
      name: 'twitter',
      icon: RiTwitterXFill,
      label: 'Twitter',
      bgColor: 'bg-black',
      textColor: 'text-white',
      getShareUrl: (url, title, description, tags) => {
        const hashtags = tags?.join(',') || '';
        // Use Twitter-specific blurb if available
        const text = shareBlurbs.twitter || (description ? `${title}\n\n${description}` : title);
        return `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}${hashtags ? `&hashtags=${hashtags}` : ''}`;
      }
    },
    {
      name: 'facebook',
      icon: FaFacebook,
      label: 'Facebook',
      bgColor: 'bg-[#4267B2]',
      textColor: 'text-white',
      getShareUrl: (url) => {
        // Facebook doesn't support custom text in the share URL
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
        // Use LinkedIn-specific blurb if available
        const summary = shareBlurbs.linkedin || description;
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}${summary ? `&summary=${encodeURIComponent(summary)}` : ''}`;
      }
    },
    {
      name: 'whatsapp',
      icon: FaWhatsapp,
      label: 'WhatsApp',
      bgColor: 'bg-[#25D366]',
      textColor: 'text-white',
      getShareUrl: (url, title, description) => {
        const text = description ? `${title}\n\n${description}\n\n${url}` : `${title}\n\n${url}`;
        return `https://wa.me/?text=${encodeURIComponent(text)}`;
      }
    },
    {
      name: 'threads',
      icon: TbBrandThreads,
      label: 'Threads',
      bgColor: 'bg-black',
      textColor: 'text-white',
      getShareUrl: (url, title, description) => {
        const text = description ? `${title}\n\n${description}\n\n${url}` : `${title}\n\n${url}`;
        return `https://www.threads.net/intent/post?text=${encodeURIComponent(text)}`;
      }
    },
    {
      name: 'bluesky',
      icon: SiBluesky,
      label: 'Bluesky',
      bgColor: 'bg-blue-500',
      textColor: 'text-white',
      getShareUrl: (url, title, description) => {
        const text = description ? `${title}\n\n${description}\n\n${url}` : `${title}\n\n${url}`;
        return `https://bsky.app/intent/compose?text=${encodeURIComponent(text)}`;
      }
    }
  ];

  // Filter platforms for mobile if needed
  const displayPlatforms = isMobile 
    ? sharePlatforms.filter(p => mobilePlatforms.includes(p.name))
    : sharePlatforms;

  // Calculate if we need to adjust the position of the share menu
  // to ensure it stays on screen on smaller devices
  const adjustPosition = () => {
    if (!shareButtonRef.current || windowWidth === 0) return {};
    
    const buttonRect = shareButtonRef.current.getBoundingClientRect();
    const menuRadius = 45; // Same as the radius used for positioning
    const rightEdge = buttonRect.right + menuRadius;
    const bottomEdge = buttonRect.bottom + menuRadius;
    
    let adjustX = 0;
    let adjustY = 0;
    
    // Check if menu would go off the right edge
    if (rightEdge > windowWidth) {
      adjustX = windowWidth - rightEdge - 10; // 10px buffer
    }
    
    // Check if menu would go off the bottom edge
    if (bottomEdge > window.innerHeight) {
      adjustY = window.innerHeight - bottomEdge - 10; // 10px buffer
    }
    
    return {
      transform: `translate(${adjustX}px, ${adjustY}px)`
    };
  };

  // Fixed position for mobile share menu (bottom right corner)
  const mobileShareMenuStyle = {
    position: 'fixed',
    bottom: '80px',
    right: '20px',
    zIndex: 1000
  } as React.CSSProperties;

  // Integrated share button with circular menu
  return (
    <div 
      ref={shareButtonRef}
      className={isMobile ? "hidden" : "absolute top-4 right-4 z-40"}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Main share button - only visible on desktop */}
      <button
        className="flex items-center justify-center p-2.5 rounded-full bg-gray-200/80 dark:bg-gray-800/80 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-700 dark:text-white shadow-sm transition-all duration-300"
        aria-label="Share this post"
        title="Share this post"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <FaShare className="w-4 h-4" />
      </button>

      {/* Circular options - desktop version */}
      <div 
        className={`absolute top-0 left-0 transition-all duration-300 ${(isHovering || isExpanded) ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        style={adjustPosition()}
      >
        {displayPlatforms.map((platform, index) => {
          // Calculate position in a circle
          const totalItems = displayPlatforms.length;
          const angle = (index * (2 * Math.PI / totalItems)) - Math.PI/2; // Start from top
          const radius = 45; // Distance from center
          const left = radius * Math.cos(angle);
          const top = radius * Math.sin(angle);

          return (
            <div 
              key={platform.name} 
              className="absolute transition-all duration-300 group"
              style={{
                transform: (isHovering || isExpanded) 
                  ? `translate(${left}px, ${top}px) scale(1)` 
                  : 'translate(0, 0) scale(0.5)',
                opacity: (isHovering || isExpanded) ? 1 : 0,
                zIndex: (isHovering || isExpanded) ? 10 : -1
              }}
            >
              {platform.name === 'copyLink' ? (
                <button
                  onClick={handleCopyLink}
                  className="flex items-center justify-center p-2 rounded-full bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-110"
                  aria-label={platform.label}
                  title={platform.label}
                >
                  <platform.icon className="w-4 h-4 text-gray-700 dark:text-white" />
                </button>
              ) : (
                <a
                  href={platform.getShareUrl?.(currentUrl, title, description, tags)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center p-2 rounded-full bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-110"
                  aria-label={platform.label}
                  title={platform.label}
                >
                  <platform.icon className="w-4 h-4 text-gray-700 dark:text-white" />
                </a>
              )}
              
              {/* Label tooltip on hover */}
              <div className="absolute top-full mt-1 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-2 py-0.5 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                {platform.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Copy link tooltip */}
      {showTooltip && (
        <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-2 py-1 rounded text-xs whitespace-nowrap z-30">
          {tooltipText}
        </div>
      )}

      {/* Mobile share menu - fixed position, quarter circle */}
      {isMobile && isExpanded && (
        <div 
          className="fixed z-[9999] transition-all duration-300"
          style={mobileShareMenuStyle}
        >
          {displayPlatforms.map((platform, index) => {
            // Calculate position in a quarter circle (bottom right)
            const totalItems = displayPlatforms.length;
            // Angle range from -π/2 (top) to 0 (right)
            const angleRange = Math.PI / 2;
            const angle = -Math.PI/2 + (index * (angleRange / (totalItems - 1)));
            const radius = 60; // Slightly larger for mobile
            const left = radius * Math.cos(angle);
            const top = radius * Math.sin(angle);

            return (
              <div 
                key={platform.name} 
                className="absolute transition-all duration-300 group"
                style={{
                  transform: `translate(${left}px, ${top}px)`,
                  opacity: 1
                }}
              >
                {platform.name === 'copyLink' ? (
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center justify-center p-3 rounded-full bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 shadow-md hover:shadow-lg transition-all duration-200"
                    aria-label={platform.label}
                    title={platform.label}
                  >
                    <platform.icon className="w-5 h-5 text-gray-700 dark:text-white" />
                  </button>
                ) : (
                  <a
                    href={platform.getShareUrl?.(currentUrl, title, description, tags)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center p-3 rounded-full bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 shadow-md hover:shadow-lg transition-all duration-200"
                    aria-label={platform.label}
                    title={platform.label}
                  >
                    <platform.icon className="w-5 h-5 text-gray-700 dark:text-white" />
                  </a>
                )}
                
                {/* Label tooltip */}
                <div className="absolute top-full mt-1 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-2 py-0.5 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  {platform.label}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SocialShare;