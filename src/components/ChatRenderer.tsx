'use client';

import React from 'react';
import { TypedContent } from '@/components/chat/ui/TypedContent';
import { ChatSegment } from '@/lib/content/markdown';

interface ChatRendererProps {
  segments: ChatSegment[];
  isDark: boolean;
}

const ChatRenderer: React.FC<ChatRendererProps> = ({ 
  segments,
  isDark
}) => {
  return (
    <div className="space-y-4 px-2">
      {segments.map((segment, index) => {
        // Hide stop marker
        if (segment.content.includes('---story:stop---')) {
          return null;
        }

        return (
          <TypedContent
            key={index}
            content={segment.content}
            isDark={isDark}
          />
        );
      })}
    </div>
  );
};

export default ChatRenderer;