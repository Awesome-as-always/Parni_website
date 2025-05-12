'use client';

import { useEffect, useRef } from 'react';

// GTM ID
const GTM_ID = 'GTM-KP3L4P7N';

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