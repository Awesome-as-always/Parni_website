'use client';

import { useEffect } from 'react';

export default function TTSInitializer() {
  useEffect(() => {
    // Load CSS from CDN since package exports are broken
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/supernal-tts-widget@1.0.1/dist/widget.css';
    link.id = 'supernal-tts-css';
    
    if (!document.getElementById('supernal-tts-css')) {
      document.head.appendChild(link);
    }

    // Initialize the Supernal TTS widget once on app load
    // Load from CDN since package exports are broken
    const script = document.createElement('script');
    script.type = 'module';
    script.id = 'supernal-tts-script';
    script.innerHTML = `
      import { SupernalTTS } from 'https://unpkg.com/supernal-tts-widget@1.0.1/dist/widget.js';
      SupernalTTS.init({
        apiUrl: 'https://tts.supernal.ai',
        provider: 'openai',
        voice: 'alloy',
        devMode: false,
      });
    `;
    
    if (!document.getElementById('supernal-tts-script')) {
      document.body.appendChild(script);
    }

    // Cleanup
    return () => {
      const cssLink = document.getElementById('supernal-tts-css');
      const scriptTag = document.getElementById('supernal-tts-script');
      if (cssLink) cssLink.remove();
      if (scriptTag) scriptTag.remove();
    };
  }, []);

  return null; // This component doesn't render anything
}
