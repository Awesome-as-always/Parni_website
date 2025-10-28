'use client';

import { useEffect } from 'react';
// Using the actual exports from package.json
import 'supernal-tts-widget/dist/widget.css';

export default function TTSInitializer() {
  useEffect(() => {
    // Initialize the Supernal TTS widget once on app load
    // Using the actual export path from package.json
    import('supernal-tts-widget/dist/widget.js')
      .then(({ SupernalTTS }) => {
        SupernalTTS.init({
          apiUrl: 'https://tts.supernal.ai',
          provider: 'openai',
          voice: 'alloy',
          devMode: false,
        });
      })
      .catch((error) => {
        console.error('Failed to load Supernal TTS widget:', error);
      });
  }, []);

  return null; // This component doesn't render anything
}
