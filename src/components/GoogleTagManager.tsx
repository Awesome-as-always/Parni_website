'use client';

import { useEffect, useRef } from 'react';

// GTM ID from environment variables
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

// Define dataLayer type consistently
type DataLayerType = any[];

declare global {
  interface Window {
    dataLayer: DataLayerType;
  }
}

export default function GoogleTagManager() {
  const initialized = useRef(false);

  useEffect(() => {
    // Don't initialize if GTM ID is not configured
    if (!GTM_ID) {
      console.warn('Google Tag Manager ID not found. Please set NEXT_PUBLIC_GTM_ID in your environment variables.');
      return;
    }

    if (initialized.current) {
      return;
    }

    initialized.current = true;

    // Initialize dataLayer
    window.dataLayer = window.dataLayer || [];
    
    // Push the gtm.start event
    window.dataLayer.push({
      'gtm.start': new Date().getTime(),
      event: 'gtm.js'
    });
    
    // Load the GTM script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    
    document.head.appendChild(script);
  }, []);
  
  // Don't render noscript if GTM ID is not configured
  if (!GTM_ID) {
    return null;
  }
  
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{
          display: 'none',
          visibility: 'hidden'
        }}
      />
    </noscript>
  );
} 