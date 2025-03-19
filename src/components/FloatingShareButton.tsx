'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { FiShare2 } from 'react-icons/fi';
import { FaTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink } from 'react-icons/fa';
import { RiTwitterXFill } from 'react-icons/ri';
import { TbBrandThreads } from 'react-icons/tb';
import { SiBluesky } from 'react-icons/si';
import { throttle } from '@/utils/debounce';
import { toast } from 'react-hot-toast';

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
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const throttledScrollRef = useRef<Function | null>(null);
  
  // Initialize the throttled scroll handler once
  const initThrottledScroll = useCallback(() => {
    if (!throttledScrollRef.current) {
      throttledScrollRef.current = throttle((currentScrollY: number) => {
        setLastScrollY(prevScrollY => {
          // If scrolling down more than 10px, hide button and close menu
          if (currentScrollY > prevScrollY + 10) {
            setIsVisible(false);
            setIsOpen(false);
          } 
          // If scrolling up more than 10px, show button
          else if (prevScrollY > currentScrollY + 10) {
            setIsVisible(true);
          }
          return currentScrollY;
        });
      }, 200);
    }
  }, []);
  
  useEffect(() => {
    // Set current URL only once when component mounts
    setCurrentUrl(window.location.href);
    
    // Initialize the throttled scroll handler
    initThrottledScroll();
    
    const handleScroll = () => {
      if (throttledScrollRef.current) {
        throttledScrollRef.current(window.scrollY);
      }
    };
    
    // Add event listener with passive option for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Close menu when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [initThrottledScroll]); // Only re-run when initThrottledScroll changes (never)
  
  const toggleMenu = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent any default navigation
    setIsOpen(!isOpen);
  };
  
  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent any default navigation
    if (navigator.clipboard && currentUrl) {
      navigator.clipboard.writeText(currentUrl);
      toast(`Link copied!`);
      setIsOpen(false);
    }
  };
  
  const openShareWindow = (e: React.MouseEvent, url: string) => {
    e.preventDefault(); // Prevent any default navigation
    window.open(url, '_blank', 'width=550,height=450');
    setIsOpen(false);
  };
  
  const shareToTwitter = (e: React.MouseEvent) => {
    const text = shareBlurbs?.twitter || (description ? `${title}\n\n${description}` : title);
    const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(text)}`;
    openShareWindow(e, url);
  };
  
  const shareToFacebook = (e: React.MouseEvent) => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
    openShareWindow(e, url);
  };
  
  const shareToLinkedIn = (e: React.MouseEvent) => {
    const text = shareBlurbs?.linkedin || title;
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}&title=${encodeURIComponent(text)}`;
    openShareWindow(e, url);
  };
  
  const shareToWhatsApp = (e: React.MouseEvent) => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${title} ${currentUrl}`)}`;
    openShareWindow(e, url);
  };
  
  const shareToThreads = (e: React.MouseEvent) => {
    const url = `https://www.threads.net/share?url=${encodeURIComponent(currentUrl)}`;
    openShareWindow(e, url);
  };
  
  const shareToBluesky = (e: React.MouseEvent) => {
    const url = `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${currentUrl}`)}`;
    openShareWindow(e, url);
  };
  
  return (
    <div
      ref={buttonRef}
      className={`fixed bottom-4 right-4 transition-all duration-300 ease-in-out z-50
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}
    >
      {/* Share Menu - positioned ABOVE the button */}
      {isOpen && (
        <div className="absolute bottom-14 right-0 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-2 grid grid-cols-3 gap-2 w-[150px]">
          <button 
            onClick={handleCopyLink}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-600 text-white hover:bg-gray-700"
            title="Copy Link"
          >
            <FaLink size={16} />
          </button>
          
          <button 
            onClick={shareToTwitter}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900"
            title="Share to Twitter"
          >
            <RiTwitterXFill size={16} />
          </button>
          
          <button 
            onClick={shareToFacebook}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#4267B2] text-white hover:opacity-90"
            title="Share to Facebook"
          >
            <FaFacebook size={16} />
          </button>
          
          <button 
            onClick={shareToLinkedIn}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0077B5] text-white hover:opacity-90"
            title="Share to LinkedIn"
          >
            <FaLinkedin size={16} />
          </button>
          
          <button 
            onClick={shareToWhatsApp}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366] text-white hover:opacity-90"
            title="Share to WhatsApp"
          >
            <FaWhatsapp size={16} />
          </button>
          
          <button 
            onClick={shareToThreads}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900"
            title="Share to Threads"
          >
            <TbBrandThreads size={16} />
          </button>
          
          <button 
            onClick={shareToBluesky}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#1DA1F2] text-white hover:opacity-90"
            title="Share to Bluesky"
          >
            <SiBluesky size={16} />
          </button>
        </div>
      )}
      
      {/* Main share button */}
      <button
        onClick={toggleMenu}
        className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 text-gray-700 dark:text-white border border-gray-200 dark:border-gray-700 shadow-md hover:bg-blue-50 dark:hover:bg-gray-700 flex items-center justify-center"
        aria-label="Share content"
      >
        <FiShare2 size={20} />
      </button>
    </div>
  );
}

export default FloatingShareButton; 