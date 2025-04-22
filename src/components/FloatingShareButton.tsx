'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { FiShare2 } from 'react-icons/fi';
import { FaTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink } from 'react-icons/fa';
import { RiTwitterXFill } from 'react-icons/ri';
import { TbBrandThreads } from 'react-icons/tb';
import { SiBluesky } from 'react-icons/si';
import { toast } from 'react-hot-toast';
import { useFloatingVisibility } from '@/hooks/useFloatingVisibility';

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
  const { isVisible, behavior } = useFloatingVisibility({
    scrollThreshold: 100,
    mobileTimeout: 0,
    behavior: 'fade'
  });
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const [mounted, setMounted] = useState(false);
  
  // Initialize component
  useEffect(() => {
    if (typeof window === 'undefined') {
      console.log('Window is undefined');
      return;
    }

    console.log('FloatingShareButton mounted');
    setMounted(true);
    setCurrentUrl(window.location.href);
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
          setTimeout(() => setIsOpen(false), 200); // Increase delay for better UX
        }
      }}
      className={`
        fixed bottom-8 right-8 z-[9999] inline-flex flex-col items-end
        transition-all duration-300 ease-in-out max-w-fit
        ${behavior === 'slide' 
          ? (isVisible ? 'translate-y-0' : 'translate-y-full')
          : (isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none')
        }
        group
      `}
      style={{
        willChange: 'transform, opacity',
        isolation: 'isolate',
        width: 'fit-content'
      }}
    >
      <div 
        className={`
          absolute bottom-full right-0 mb-2 dark:bg-gray-800/90 bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl
          flex flex-col gap-2 p-3 pb-4 pt-4
          transform transition-all duration-300 ease-in-out origin-bottom-right
          ${isOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}
          md:group-hover:opacity-100 md:group-hover:scale-100 md:group-hover:pointer-events-auto
        `}
      >
        {/* Invisible extender div to improve hover target area */}
        <div className="absolute inset-0 -bottom-4 -top-2 -left-2 -right-2" />

        <button 
          onClick={(e) => shareContent(e, 'copy')}
          className="flex items-center justify-center w-12 h-12 rounded-full dark:bg-gray-700/80 bg-gray-200/80 dark:text-white text-gray-800 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          title="Copy Link"
        >
          <FaLink className="w-5 h-5" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'twitter')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-black text-white hover:bg-gray-900 transition-colors"
          title="Share on Twitter"
        >
          <RiTwitterXFill className="w-5 h-5" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'facebook')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-[#4267B2] text-white hover:opacity-90 transition-opacity"
          title="Share on Facebook"
        >
          <FaFacebook className="w-5 h-5" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'linkedin')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-[#0077B5] text-white hover:opacity-90 transition-opacity"
          title="Share on LinkedIn"
        >
          <FaLinkedin className="w-5 h-5" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'whatsapp')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-[#25D366] text-white hover:opacity-90 transition-opacity"
          title="Share on WhatsApp"
        >
          <FaWhatsapp className="w-5 h-5" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'threads')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-black text-white hover:bg-gray-900 transition-colors"
          title="Share on Threads"
        >
          <TbBrandThreads className="w-5 h-5" />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'bluesky')}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-[#0285FF] text-white hover:opacity-90 transition-opacity"
          title="Share on Bluesky"
        >
          <SiBluesky className="w-5 h-5" />
        </button>
      </div>
      
      <button
        onClick={() => {
          setIsOpen(!isOpen);
        }}
        onMouseEnter={() => {
          if (window.matchMedia('(hover: hover)').matches) {
            setIsOpen(true);
          }
        }}
        className={`
          w-12 h-12 rounded-full dark:bg-gray-800/90 bg-white/90 backdrop-blur-sm dark:text-gray-200 text-gray-800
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