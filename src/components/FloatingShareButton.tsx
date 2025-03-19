'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { FiShare2 } from 'react-icons/fi';
import { FaTwitter, FaFacebook, FaLinkedin, FaWhatsapp, FaLink } from 'react-icons/fa';
import { RiTwitterXFill } from 'react-icons/ri';
import { TbBrandThreads } from 'react-icons/tb';
import { SiBluesky } from 'react-icons/si';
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
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [currentUrl, setCurrentUrl] = useState('');
  const scrollUpObserver = useRef<IntersectionObserver | null>(null);
  const scrollDownObserver = useRef<IntersectionObserver | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);
  
  // Set the URL only once when the component mounts and setup observers
  useEffect(() => {
    setCurrentUrl(window.location.href);
    
    // Create sentinels
    const topSentinel = document.createElement('div');
    topSentinel.style.position = 'fixed';
    topSentinel.style.top = '0';
    topSentinel.style.height = '5px';
    topSentinel.style.width = '100%';
    topSentinel.style.pointerEvents = 'none';
    topSentinel.style.opacity = '0';
    document.body.appendChild(topSentinel);
    topSentinelRef.current = topSentinel;
    
    const bottomSentinel = document.createElement('div');
    bottomSentinel.style.position = 'fixed';
    bottomSentinel.style.bottom = '50%';
    bottomSentinel.style.height = '5px';
    bottomSentinel.style.width = '100%';
    bottomSentinel.style.pointerEvents = 'none';
    bottomSentinel.style.opacity = '0';
    document.body.appendChild(bottomSentinel);
    bottomSentinelRef.current = bottomSentinel;
    
    // Use IntersectionObserver instead of scroll events to avoid triggering history API
    const createObservers = () => {
      // Observer for top sentinel - when visible, show the button
      scrollUpObserver.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        },
        { threshold: 0.1 }
      );
      
      // Observer for bottom sentinel - when visible, hide the button
      scrollDownObserver.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting) {
            setIsVisible(false);
            setIsOpen(false);
          }
        },
        { threshold: 0.1 }
      );
      
      // Start observing
      if (topSentinelRef.current && scrollUpObserver.current) {
        scrollUpObserver.current.observe(topSentinelRef.current);
      }
      
      if (bottomSentinelRef.current && scrollDownObserver.current) {
        scrollDownObserver.current.observe(bottomSentinelRef.current);
      }
    };
    
    // Handle clicks outside to close the menu
    function handleClickOutside(event: MouseEvent) {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    
    // Create observers after DOM has loaded
    if (document.readyState === 'complete') {
      createObservers();
    } else {
      window.addEventListener('load', createObservers);
    }
    
    // Add click event listener
    document.addEventListener('click', handleClickOutside);
    
    // Clean up
    return () => {
      // Disconnect observers
      scrollUpObserver.current?.disconnect();
      scrollDownObserver.current?.disconnect();
      
      // Remove sentinels
      if (topSentinelRef.current) {
        topSentinelRef.current.remove();
      }
      if (bottomSentinelRef.current) {
        bottomSentinelRef.current.remove();
      }
      
      // Remove event listeners
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('load', createObservers);
    };
  }, []); // Empty dependency array - only run once on mount
  
  // All share functions use the same handler to avoid duplication
  const shareContent = useCallback((e: React.MouseEvent, platform: string) => {
    e.preventDefault(); // Prevent default behavior
    
    // Ensure URL is set
    if (!currentUrl) return;
    
    let shareUrl = '';
    
    switch (platform) {
      case 'copy':
        if (navigator.clipboard) {
          navigator.clipboard.writeText(currentUrl)
            .then(() => toast('Link copied!'))
            .catch(err => console.error('Failed to copy:', err));
        }
        break;
      
      case 'twitter':
        const twitterText = shareBlurbs?.twitter || (description ? `${title}\n\n${description}` : title);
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
    
    // Open share dialog if URL is set
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=550,height=450');
    }
    
    // Always close the menu after sharing
    setIsOpen(false);
  }, [currentUrl, title, description, shareBlurbs]);
  
  // Toggle the share menu
  const toggleMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsOpen(prev => !prev);
  }, []);
  
  // Rendering optimized with memoized button groups
  const renderShareButtons = useCallback(() => {
    // Only render if menu is open
    if (!isOpen) return null;
    
    return (
      <div className="absolute bottom-14 right-0 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-2 grid grid-cols-3 gap-2 w-[150px]">
        <button 
          onClick={(e) => shareContent(e, 'copy')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-600 text-white hover:bg-gray-700"
          title="Copy Link"
        >
          <FaLink size={16} />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'twitter')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900"
          title="Share to Twitter"
        >
          <RiTwitterXFill size={16} />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'facebook')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#4267B2] text-white hover:opacity-90"
          title="Share to Facebook"
        >
          <FaFacebook size={16} />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'linkedin')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0077B5] text-white hover:opacity-90"
          title="Share to LinkedIn"
        >
          <FaLinkedin size={16} />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'whatsapp')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366] text-white hover:opacity-90"
          title="Share to WhatsApp"
        >
          <FaWhatsapp size={16} />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'threads')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900"
          title="Share to Threads"
        >
          <TbBrandThreads size={16} />
        </button>
        
        <button 
          onClick={(e) => shareContent(e, 'bluesky')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#1DA1F2] text-white hover:opacity-90"
          title="Share to Bluesky"
        >
          <SiBluesky size={16} />
        </button>
      </div>
    );
  }, [isOpen, shareContent]);
  
  return (
    <div
      ref={buttonRef}
      className={`fixed bottom-4 right-4 transition-all duration-300 ease-in-out z-50
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}
    >
      {renderShareButtons()}
      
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