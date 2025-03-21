'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { FiShare2 } from 'react-icons/fi';
import { FaTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink } from 'react-icons/fa';
import { RiTwitterXFill } from 'react-icons/ri';
import { TbBrandThreads } from 'react-icons/tb';
import { SiBluesky } from 'react-icons/si';
import { toast } from 'react-hot-toast';

// Throttle helper
function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

interface FloatingShareButtonProps {
  title: string;
  description?: string;
  tags?: string[];
  shareBlurbs?: {
    twitter?: string;
    facebook?: string;
    linkedin?: string;
  };
}

function FloatingShareButton({
  title,
  description = '',
  tags,
  shareBlurbs,
}: FloatingShareButtonProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const [mounted, setMounted] = useState(false);
  const lastScrollY = useRef(0);
  
  // Initialize component
  useEffect(() => {
    if (typeof window === 'undefined') {
      console.log('Window is undefined');
      return;
    }

    console.log('FloatingShareButton mounted');
    setMounted(true);
    setCurrentUrl(window.location.href);

    // Find the scrollable container
    const getScrollContainer = () => {
      // Check if main content is scrollable
      const mainContent = document.querySelector('main');
      if (mainContent && mainContent.scrollHeight > mainContent.clientHeight) {
        console.log('Using main content as scroll container');
        return mainContent as HTMLElement;
      }
      // Check if body is scrollable
      if (document.body.scrollHeight > window.innerHeight) {
        console.log('Using body as scroll container');
        return document.body as HTMLElement;
      }
      // Fallback to window
      console.log('Using window as scroll container');
      return window;
    };

    const scrollContainer = getScrollContainer();
    const isWindowContainer = scrollContainer === window;
    lastScrollY.current = isWindowContainer ? window.scrollY : (scrollContainer as HTMLElement).scrollTop;

    const handleScroll = (e: Event) => {
      // Get current scroll position based on container
      const currentScroll = isWindowContainer ? window.scrollY : (scrollContainer as HTMLElement).scrollTop;
      const containerHeight = isWindowContainer ? window.innerHeight : (scrollContainer as HTMLElement).clientHeight;
      const scrollHeight = isWindowContainer ? document.documentElement.scrollHeight : (scrollContainer as HTMLElement).scrollHeight;
      
      const isScrollingDown = currentScroll > lastScrollY.current;
      const isAtBottom = Math.ceil(containerHeight + currentScroll) >= (scrollHeight - 50);
      const isAtTop = currentScroll < 100;

      const shouldBeVisible = isAtTop || isAtBottom || !isScrollingDown;
      
      setIsVisible(shouldBeVisible);
      if (isScrollingDown && !isAtBottom) {
        setIsOpen(false);
      }
      
      lastScrollY.current = currentScroll;
    };

    // Throttle the scroll handler
    const throttledScroll = throttle(handleScroll, 100);

    // Add scroll event listener to the appropriate container
    if (scrollContainer === window) {
      window.addEventListener('scroll', throttledScroll, { passive: true });
    } else {
      scrollContainer.addEventListener('scroll', throttledScroll, { passive: true });
    }

    // Initial check
    handleScroll(new Event('scroll'));

    return () => {
      if (scrollContainer === window) {
        window.removeEventListener('scroll', throttledScroll);
      } else {
        scrollContainer.removeEventListener('scroll', throttledScroll);
      }
    };
  }, []);
  
  // Set up click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);
  
  const shareContent = useCallback((e: React.MouseEvent, platform: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!currentUrl) return;
    
    let shareUrl = '';
    
    switch (platform) {
      case 'copy':
        navigator.clipboard?.writeText(currentUrl)
          .then(() => toast.success('Link copied!'))
          .catch(() => toast.error('Failed to copy link'));
        break;
      
      case 'twitter':
        const twitterText = shareBlurbs?.twitter || `${title}${description ? `\n\n${description}` : ''}`;
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(twitterText)}`;
        break;
      
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
        break;
      
      case 'linkedin':
        const linkedinText = shareBlurbs?.linkedin || title;
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}&title=${encodeURIComponent(linkedinText)}`;
        break;
      
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${currentUrl}`)}`;
        break;
      
      case 'threads':
        shareUrl = `https://www.threads.net/share?url=${encodeURIComponent(currentUrl)}`;
        break;
      
      case 'bluesky':
        shareUrl = `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${currentUrl}`)}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=550,height=450');
    }
    
    setIsOpen(false);
  }, [currentUrl, title, description, shareBlurbs]);
  
  if (!mounted) return null;

  // Portal the component to the body to avoid stacking context issues
  return (
    <div 
      ref={buttonRef}
      onMouseLeave={() => {
        if (window.matchMedia('(hover: hover)').matches) {
          setIsOpen(false);
        }
      }}
      className={`
        fixed bottom-8 right-8 z-[9999] flex flex-col items-end
        transition-all duration-300 ease-in-out
        ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}
        group
      `}
      style={{
        willChange: 'transform, opacity',
        isolation: 'isolate',
      }}
    >
      <div 
        className={`
          mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl p-3 
          grid grid-cols-3 gap-2 min-w-[180px]
          transform transition-all duration-300 ease-in-out
          opacity-0 scale-95 pointer-events-none
          md:group-hover:opacity-100 md:group-hover:scale-100 md:group-hover:pointer-events-auto
          ${isOpen ? 'opacity-100 scale-100 pointer-events-auto' : ''}
        `}
      >
        <button 
          onClick={(e) => shareContent(e, 'copy')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-600 text-white hover:bg-gray-700 transition-colors"
          title="Copy Link"
        >
          <FaLink className="w-4 h-4" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'twitter')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900 transition-colors"
          title="Share on Twitter"
        >
          <RiTwitterXFill className="w-4 h-4" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'facebook')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#4267B2] text-white hover:opacity-90 transition-opacity"
          title="Share on Facebook"
        >
          <FaFacebook className="w-4 h-4" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'linkedin')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0077B5] text-white hover:opacity-90 transition-opacity"
          title="Share on LinkedIn"
        >
          <FaLinkedin className="w-4 h-4" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'whatsapp')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366] text-white hover:opacity-90 transition-opacity"
          title="Share on WhatsApp"
        >
          <FaWhatsapp className="w-4 h-4" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'threads')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900 transition-colors"
          title="Share on Threads"
        >
          <TbBrandThreads className="w-4 h-4" />
        </button>
      </div>
      
      <button
        onClick={() => {
          // Only toggle on click for mobile or if already open
          if (window.matchMedia('(hover: none)').matches || isOpen) {
            setIsOpen(!isOpen);
          }
        }}
        onMouseEnter={() => {
          // Only set open on hover for non-mobile
          if (window.matchMedia('(hover: hover)').matches) {
            setIsOpen(true);
          }
        }}
        className={`
          w-12 h-12 rounded-full bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 
          shadow-lg hover:shadow-xl flex items-center justify-center 
          transition-all duration-300 transform
          ${isOpen ? 'scale-110' : 'scale-100'}
        `}
        title="Share this page"
      >
        <FiShare2 className="w-5 h-5" />
      </button>
    </div>
  );
}

export default FloatingShareButton; 