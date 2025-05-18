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

  // Set current URL - update whenever pathname changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUrl(window.location.href);
    }
  }, [pathname]); // Add pathname dependency so URL updates on navigation

  // Close menu when route changes AND NOTIFY PARENT
  React.useEffect(() => {
    setIsOpen(false);
    setShowQRCode(false);
    setShowSearch(false);
    onMenuToggle?.(false);
    document.body.classList.remove('menu-open');
  }, [pathname, onMenuToggle]);

  // Add keyboard event handler for ESC key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setShowQRCode(false);
        setShowSearch(false);
        document.body.classList.remove('menu-open');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ensure menu state is properly synced on mobile
  useEffect(() => {
    if (isOpen) {
      // Make sure body scrolling is disabled when menu is open
      document.body.classList.add('menu-open');
      
      // Ensure the menu is visible by forcing a layout recalculation
      if (isMobile) {
        const menu = document.querySelector('.mobile-menu') as HTMLElement;
        if (menu) {
          menu.classList.add('active');
          // Force a layout recalculation
          void menu.offsetHeight;
        }
      }
    } else {
      document.body.classList.remove('menu-open');
    }
  }, [isOpen, isMobile]);

  // Add handlers that notify parent
  const handleMenuButtonClick = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    setShowQRCode(false);
    setShowSearch(false);
    onMenuToggle?.(newState);
    
    // Toggle body class
    if (newState) {
      document.body.classList.add('menu-open');
      // Force repaint to ensure menu appears correctly
      window.requestAnimationFrame(() => {
        const menu = document.querySelector('.mobile-menu');
        const overlay = document.querySelector('.mobile-menu-overlay');
        if (menu) menu.classList.add('active');
        if (overlay) overlay.classList.add('active');
      });
    } else {
      document.body.classList.remove('menu-open');
      // Remove active class
      const menu = document.querySelector('.mobile-menu');
      const overlay = document.querySelector('.mobile-menu-overlay');
      if (menu) menu.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
    }
  };

  const handleQRCodeClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent any default behavior
    e.stopPropagation(); // Prevent event bubbling
    setShowQRCode(true); // Explicitly set to true to show QR code
    setIsOpen(false);
    setShowSearch(false);
    document.body.classList.remove('menu-open');
  };
  
  const handleSearchClick = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();
    setShowSearch(true);
    setIsOpen(false);
    setShowQRCode(false);
    document.body.classList.remove('menu-open');
  };

  const handleMobileLinkClick = () => {
    setIsOpen(false);
    setShowQRCode(false);
    setShowSearch(false);
    onMenuToggle?.(false);
    document.body.classList.remove('menu-open');
    
    // Ensure menu closes correctly
    const menu = document.querySelector('.mobile-menu');
    const overlay = document.querySelector('.mobile-menu-overlay');
    if (menu) menu.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
  };

  // QR Code Modal Component
  const QRCodeModal = () => {
    if (!showQRCode) return null;
    
    // Get page title from document or fallback to derived title from URL
    const getPageTitle = () => {
      if (typeof document !== 'undefined' && document.title) {
        return document.title;
      }
      // Extract title from pathname as fallback
      const path = pathname || '';
      if (path === '/') return 'Home';
      const segment = path.split('/').pop() || '';
      return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    };
    
    // Ensure we have a valid URL
    const qrCodeUrl = currentUrl || (typeof window !== 'undefined' ? window.location.href : '');
    
    return (
      <div 
        className="mobile-qr-popup active" 
        onClick={(e) => {
          e.stopPropagation();
          setShowQRCode(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-code-title"
      >
        <div 
          className="qr-content"
          onClick={(e) => e.stopPropagation()} // Prevent clicks inside from closing
        >
          <button 
            className="qr-close-button"
            onClick={() => setShowQRCode(false)}
            aria-label="Close QR code"
          >
            <X size={20} strokeWidth={2.5} />
          </button>
          <h3 id="qr-code-title">Scan to visit</h3>
          {qrCodeUrl && (
            <>
              <div className="qr-container">
                <QRCodeSVG 
                  value={qrCodeUrl} 
                  size={220} 
                  bgColor={"#FFFFFF"}
                  fgColor={"#000000"}
                  level={"L"}
                  includeMargin={false}
                  style={{ display: 'block', maxWidth: '100%' }} 
                />
              </div>
              <div className="shared-url">
                {getPageTitle()}
              </div>
              <div className="shared-url" style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                {qrCodeUrl}
              </div>
            </>
          )}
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
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 m-0 p-0">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-0">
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
                className="p-1 md:p-2 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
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
                  className="p-1 md:p-2 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
                  aria-label="Search"
                >
                  <Search size={20} />
                </button>
                <button
                  onClick={handleMenuButtonClick}
                  className="p-1 md:p-2 rounded-md text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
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
          onClick={() => {
            setIsOpen(false);
            setShowQRCode(false);
            setShowSearch(false);
            document.body.classList.remove('menu-open');
            
            // Ensure menu closes correctly
            const menu = document.querySelector('.mobile-menu');
            const overlay = document.querySelector('.mobile-menu-overlay');
            if (menu) menu.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
          }}
        />

        {/* Mobile menu */}
        <div className={`mobile-menu ${isOpen ? 'active' : ''}`}>
          <div className="px-4 py-6 space-y-6 overflow-y-auto">
            <nav className="grid gap-y-4">
              {sections.map((section) => {
                const isActive = section.id === currentSection;
                return (
                  <Link
                    key={section.id}
                    href={`/${section.id}`}
                    className={`text-base font-medium transition-colors ${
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