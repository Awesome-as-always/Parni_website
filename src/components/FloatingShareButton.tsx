'use client';

import { useEffect, useState, useRef } from 'react';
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
  
  useEffect(() => {
    // Set current URL and initial scroll position
    setCurrentUrl(window.location.href);
    
    const handleScroll = throttle(() => {
      const currentScrollY = window.scrollY;
      
      // If scrolling down more than 10px, hide button and close menu
      if (currentScrollY > lastScrollY + 10) {
        setIsVisible(false);
        setIsOpen(false);
      } 
      // If scrolling up more than 10px, show button
      else if (lastScrollY > currentScrollY + 10) {
        setIsVisible(true);
      }
      
      // Always update last scroll position
      setLastScrollY(currentScrollY);
    }, 150);
    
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
  }, []); // Empty dependency array since we're using state updater functions
  
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  
  const handleCopyLink = () => {
    if (navigator.clipboard && currentUrl) {
      navigator.clipboard.writeText(currentUrl);
      toast(`Link copied!`);
      setIsOpen(false);
    }
  };
  
  const shareToTwitter = () => {
    const text = description ? `${title}\n\n${description}` : title;
    const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };
  
  const shareToFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };
  
  const shareToLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}&title=${encodeURIComponent(title)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };
  
  const shareToWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${title} ${currentUrl}`)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };
  
  const shareToThreads = () => {
    const url = `https://www.threads.net/share?url=${encodeURIComponent(currentUrl)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };
  
  const shareToBluesky = () => {
    const url = `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title} ${currentUrl}`)}`;
    window.open(url, '_blank');
    setIsOpen(false);
  };
  
  return (
    <div
      ref={buttonRef}
      className={`fixed bottom-4 right-4 transition-all duration-300 ease-in-out z-50
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}
      style={{ position: 'fixed' }} // Redundant with className but ensures fixed positioning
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