'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BlogContext } from '@/app/providers';
import SearchBar from './SearchBar';
import ThemeToggle from './ThemeToggle';
import { QRCodeSVG } from 'qrcode.react';
import { Search, QrCode, Menu, X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface HeaderProps {
  sections: Array<{
    id: string;
    title: string;
  }>;
  onMenuToggle?: (isOpen: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ sections, onMenuToggle }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const { posts } = React.useContext(BlogContext);
  const pathname = usePathname();
  const [currentUrl, setCurrentUrl] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Set mounted state for portal rendering
  useEffect(() => {
    setIsMounted(true);
    
    // Check if we're on mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get current section from pathname
  const currentSection = pathname?.split('/')[1];

  // Set current URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUrl(window.location.href);
    }
  }, [pathname]);

  // Close all modals when route changes and notify parent
  useEffect(() => {
    closeAllModals();
  }, [pathname]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Utility function to close all modals
  const closeAllModals = () => {
    setIsOpen(false);
    setShowQRCode(false);
    setShowSearch(false);
    onMenuToggle?.(false);
    document.body.classList.remove('menu-open');
    
    // Clean up DOM classes
    const menu = document.querySelector('.mobile-menu');
    const overlay = document.querySelector('.mobile-menu-overlay');
    if (menu) menu.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
  };

  // Handle menu button click
  const handleMenuButtonClick = () => {
    const newState = !isOpen;
    
    // Close other modals first
    setShowQRCode(false);
    setShowSearch(false);
    
    // Set new menu state
    setIsOpen(newState);
    onMenuToggle?.(newState);
    
    if (newState) {
      document.body.classList.add('menu-open');
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        const menu = document.querySelector('.mobile-menu');
        const overlay = document.querySelector('.mobile-menu-overlay');
        if (menu) menu.classList.add('active');
        if (overlay) overlay.classList.add('active');
      });
    } else {
      document.body.classList.remove('menu-open');
      const menu = document.querySelector('.mobile-menu');
      const overlay = document.querySelector('.mobile-menu-overlay');
      if (menu) menu.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
    }
  };

  const handleQRCodeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    closeAllModals();
    setShowQRCode(true);
  };
  
  const handleSearchClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    closeAllModals();
    setShowSearch(true);
  };

  const handleMobileLinkClick = () => {
    closeAllModals();
  };

  const handleOverlayClick = () => {
    closeAllModals();
  };

  // QR Code Modal Component
  const QRCodeModal = () => {
    if (!showQRCode) return null;
    
    const getPageTitle = () => {
      if (typeof document !== 'undefined' && document.title) {
        return document.title;
      }
      const path = pathname || '';
      if (path === '/') return 'Home';
      const segment = path.split('/').pop() || '';
      return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    };
    
    const qrCodeUrl = currentUrl || (typeof window !== 'undefined' ? window.location.href : '');
    
    return (
      <div 
        className="mobile-qr-popup active"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowQRCode(false);
        }}
      >
        <div 
          className="qr-modal-content"
          onClick={(e) => e.stopPropagation()}
        >
          <h3>{getPageTitle()}</h3>
          <div className="qr-container">
            <QRCodeSVG
              value={qrCodeUrl}
              size={200}
              bgColor="#ffffff"
              fgColor="#000000"
              level="M"
            />
          </div>
          <div className="shared-url">{qrCodeUrl}</div>
          <button
            className="qr-close-button"
            onClick={() => setShowQRCode(false)}
            aria-label="Close QR code"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  };

  // Search Modal Component
  const SearchModal = () => {
    if (!showSearch) return null;
    
    return (
      <div 
        className="mobile-search-popup active"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setShowSearch(false);
        }}
      >
        <div 
          className="search-modal-content"
          onClick={(e) => e.stopPropagation()}
        >
          <SearchBar 
            posts={posts || []} 
            isMobile={true}
            onClose={() => setShowSearch(false)}
          />
        </div>
      </div>
    );
  };

  return (
    <>
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Home link */}
            <div className="flex items-center">
              <Link href="/" className="site-title text-lg md:text-xl font-bold truncate">
                Ian Derrington
              </Link>
            </div>

            {/* Desktop menu */}
            <nav className="hidden md:flex items-center space-x-6">
              {sections.map((section) => {
                const isActive = section.id === currentSection;
                return (
                  <Link
                    key={section.id}
                    href={`/${section.id}`}
                    className={`text-base font-medium transition-colors ${
                      isActive 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {section.title}
                  </Link>
                );
              })}
            </nav>
            
            {/* Desktop controls */}
            <div className="flex items-center space-x-2 md:space-x-4">
              {/* QR code button - always visible */}
              <button
                type="button"
                onClick={handleQRCodeClick}
                className="p-2 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                aria-label="Show QR code"
              >
                <QrCode size={20} />
              </button>
              
              {/* Desktop-only controls */}
              <div className="hidden md:flex items-center space-x-4">
                <SearchBar posts={posts || []} />
                <ThemeToggle />
              </div>

              {/* Mobile-only controls */}
              <div className="md:hidden flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleSearchClick}
                  className="p-2 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                  aria-label="Search"
                >
                  <Search size={20} />
                </button>
                <button
                  onClick={handleMenuButtonClick}
                  className="p-2 rounded-md text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 transition-colors"
                  aria-label="Toggle mobile menu"
                  aria-expanded={isOpen}
                >
                  {isOpen ? (
                    <X size={24} />
                  ) : (
                    <Menu size={24} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu overlay */}
        <div 
          className={`mobile-menu-overlay ${isOpen ? 'active' : ''}`} 
          onClick={handleOverlayClick}
          aria-hidden="true"
        />

        {/* Mobile menu */}
        <div className={`mobile-menu ${isOpen ? 'active' : ''}`}>
          <div className="px-4 py-6 space-y-6 overflow-y-auto">
            <nav className="space-y-4">
              {sections.map((section) => {
                const isActive = section.id === currentSection;
                return (
                  <Link
                    key={section.id}
                    href={`/${section.id}`}
                    className={`block text-base font-medium transition-colors py-2 ${
                      isActive 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-gray-900 dark:text-white hover:text-gray-600 dark:hover:text-gray-300'
                    }`}
                    onClick={handleMobileLinkClick}
                  >
                    {section.title}
                  </Link>
                );
              })}
            </nav>
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Render modals via portal to avoid DOM nesting issues */}
      {isMounted && typeof document !== 'undefined' && (
        <>
          {createPortal(<QRCodeModal />, document.body)}
          {createPortal(<SearchModal />, document.body)}
        </>
      )}
    </>
  );
};

export default Header; 