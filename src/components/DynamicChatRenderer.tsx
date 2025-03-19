'use client';

import dynamic from 'next/dynamic';

// Dynamically import the ChatRenderer component with no SSR
// This is necessary because it uses browser APIs like IntersectionObserver
const ChatRenderer = dynamic(() => import('@/components/ChatRenderer'), { ssr: false });

interface DynamicChatRendererProps {
  segments: string[];
  initialSegmentsToShow?: number;
}

const DynamicChatRenderer = ({ segments, initialSegmentsToShow }: DynamicChatRendererProps) => {
  return <ChatRenderer segments={segments} initialSegmentsToShow={initialSegmentsToShow} />;
};

export default DynamicChatRenderer; 