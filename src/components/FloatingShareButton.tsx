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
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  
  useEffect(() => {
    setCurrentUrl(window.location.href);
    
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const windowHeight = window.innerHeight;
          const documentHeight = document.documentElement.scrollHeight;
          
          // Show button when:
          // 1. Scrolling up
          // 2. At the top of the page
          // 3. Near the bottom of the page (within viewport height)
          if (
            currentScrollY <= 0 || // At top
            currentScrollY < lastScrollY.current || // Scrolling up
            (documentHeight - (currentScrollY + windowHeight) < 100) // Near bottom
          ) {
            setIsVisible(true);
          } else {
            setIsVisible(false);
            setIsOpen(false);
          }
          
          lastScrollY.current = currentScrollY;
          ticking.current = false;
        });
        
        ticking.current = true;
      }
    };
    
    const handleClickOutside = (event: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    
    // Initial visibility check
    handleScroll();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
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
  
  const toggleMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(prev => !prev);
  }, []);
  
  return (
    <div 
      ref={buttonRef}
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        zIndex: 9999,
        transform: isVisible ? 'none' : 'translateY(100px)',
        opacity: isVisible ? 1 : 0,
        transition: 'transform 0.3s ease, opacity 0.3s ease',
        pointerEvents: isVisible ? 'auto' : 'none'
      }}
    >
      <button
        onClick={toggleMenu}
        className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 
          shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-300"
        title="Share this page"
      >
        <FiShare2 className="w-5 h-5" />
      </button>
      
      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl 
          border border-gray-200 dark:border-gray-700 p-2 grid grid-cols-3 gap-2 w-[150px]">
          <button 
            onClick={(e) => shareContent(e, 'copy')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-600 text-white hover:bg-gray-700"
            title="Copy Link"
          >
            <FaLink className="w-4 h-4" />
          </button>
          
          <button 
            onClick={(e) => shareContent(e, 'twitter')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900"
            title="Share on Twitter"
          >
            <RiTwitterXFill className="w-4 h-4" />
          </button>
          
          <button 
            onClick={(e) => shareContent(e, 'facebook')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#4267B2] text-white hover:opacity-90"
            title="Share on Facebook"
          >
            <FaFacebook className="w-4 h-4" />
          </button>
          
          <button 
            onClick={(e) => shareContent(e, 'linkedin')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0077B5] text-white hover:opacity-90"
            title="Share on LinkedIn"
          >
            <FaLinkedin className="w-4 h-4" />
          </button>
          
          <button 
            onClick={(e) => shareContent(e, 'whatsapp')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#25D366] text-white hover:opacity-90"
            title="Share on WhatsApp"
          >
            <FaWhatsapp className="w-4 h-4" />
          </button>
          
          <button 
            onClick={(e) => shareContent(e, 'threads')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-black text-white hover:bg-gray-900"
            title="Share on Threads"
          >
            <TbBrandThreads className="w-4 h-4" />
          </button>
          
          <button 
            onClick={(e) => shareContent(e, 'bluesky')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#1DA1F2] text-white hover:opacity-90"
            title="Share on Bluesky"
          >
            <SiBluesky className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default FloatingShareButton; 