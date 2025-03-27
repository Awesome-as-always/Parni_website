'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { ChatSegment, splitContentByHorizontalRule } from '@/lib/content/markdown';

// Import the base ChatRenderer
const BaseChatRenderer = dynamic(() => import('./ChatRenderer'), { ssr: false });

export interface DynamicChatRendererProps {
  content: string;  // Raw HTML content
  config?: any;  // Keep for compatibility but ignore for now
}

function DynamicChatRenderer({
  content,
}: DynamicChatRendererProps) {
  const [segments, setSegments] = useState<ChatSegment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    // Process content into segments
    const processedSegments = splitContentByHorizontalRule(content);
    setSegments(processedSegments);
    setIsLoading(false);
  }, [content]);

  if (isLoading) {
    return <div className="flex justify-center p-8">
      <div className="animate-pulse flex space-x-4">
        <div className="flex-1 space-y-4 py-1">
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    </div>;
  }

  return (
    <BaseChatRenderer
      segments={segments}
      isDark={isDark}
    />
  );
}

export default DynamicChatRenderer;