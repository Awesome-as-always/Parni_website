'use client';

// Use the official TTSInitializer from the @supernal/tts-widget package
import { TTSInitializer } from '@supernal/tts-widget/react';
import '@supernal/tts-widget/widget.css';

export default function TTSInit() {
  return (
    <TTSInitializer
      apiUrl={process.env.NEXT_PUBLIC_TTS_API_URL || 'https://tts.supernal.ai'}
      apiKey={process.env.NEXT_PUBLIC_TTS_API_KEY || ''}
      provider="openai"
      voice="alloy"
      speed={1.0}
      clientSideSpeed={true}
      showBranding={true}
      mode="auto"
      version="major"
    />
  );
}
