'use client';

import { useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Script from 'next/script';

interface SafeHTMLProps {
  html: string;
  className?: string;
}

/**
 * A component that renders HTML content
 * Uses dangerouslySetInnerHTML since we trust our content
 * Handles script loading properly with cleanup
 */
export default function SafeHTML({ html, className = '' }: SafeHTMLProps) {
  const params = useParams();
  const section = params?.section as string || '';
  const hasHubspotForm = html.includes('hbspt.forms') || html.includes('hubspot-form');
  const containerRef = useRef<HTMLDivElement>(null);
  const formInitializedRef = useRef(false);

  // Process the HTML to fix relative image paths
  const processHtml = (html: string): string => {
    if (typeof window === 'undefined') return html; // Return unprocessed during SSR
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Process images to fix relative paths
    const images = tempDiv.querySelectorAll('img');
    images.forEach(img => {
      const src = img.getAttribute('src');
      if (src && src.startsWith('./') && section) {
        const newSrc = `/${section}/${src.substring(2)}`;
        img.setAttribute('src', newSrc);
      }
    });

    // Remove any existing HubSpot script tags but keep the form div
    const scripts = tempDiv.getElementsByTagName('script');
    Array.from(scripts).forEach(script => {
      if (script.src.includes('hsforms') || script.innerHTML.includes('hbspt.forms')) {
        script.remove();
      }
    });
    
    return tempDiv.innerHTML;
  };

  // Function to initialize HubSpot form
  const initializeForm = () => {
    if (!containerRef.current || formInitializedRef.current) return;

    const hubspotDiv = containerRef.current.querySelector('#hubspot-form');
    if (hubspotDiv) {
      try {
        // Clear any existing content in the div
        hubspotDiv.innerHTML = '';
        
        window.hbspt.forms.create({
          region: "na1",
          portalId: "46224345",
          formId: "4064c69f-90ef-43d2-b1b2-5968d7a407d6",
          target: "#hubspot-form",
          onFormReady: () => {
            formInitializedRef.current = true;
          }
        });
      } catch (error) {
        console.error('Error creating HubSpot form:', error);
      }
    }
  };

  // Effect to handle HubSpot form initialization
  useEffect(() => {
    if (!hasHubspotForm || !containerRef.current) return;

    // Reset the initialization flag when the content changes
    formInitializedRef.current = false;

    // If HubSpot is already loaded, initialize form immediately
    if (window.hbspt) {
      initializeForm();
      return;
    }

    // Otherwise, wait for the script to load
    const checkHubSpot = setInterval(() => {
      if (window.hbspt) {
        clearInterval(checkHubSpot);
        initializeForm();
      }
    }, 100);

    // Cleanup function
    return () => {
      clearInterval(checkHubSpot);
      // Reset initialization flag on cleanup
      formInitializedRef.current = false;
      // Clear the form container if it exists
      if (containerRef.current) {
        const formDiv = containerRef.current.querySelector('#hubspot-form');
        if (formDiv) {
          formDiv.innerHTML = '';
        }
      }
    };
  }, [hasHubspotForm, html]);

  return (
    <>
      {hasHubspotForm && (
        <Script 
          src="//js.hsforms.net/forms/embed/v2.js"
          strategy="afterInteractive"
          onLoad={() => {
            if (window.hbspt && !formInitializedRef.current) {
              initializeForm();
            }
          }}
        />
      )}
      
      <div 
        ref={containerRef}
        className={className} 
        dangerouslySetInnerHTML={{ __html: processHtml(html) }}
      />
    </>
  );
}

// Add type for HubSpot's global object
declare global {
  interface Window {
    hbspt: any;
  }
} 