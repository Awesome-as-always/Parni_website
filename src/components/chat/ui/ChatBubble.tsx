import React from 'react';

interface ChatBubbleProps {
  content: string;
  isVisible: boolean;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ content, isVisible }) => {
  return (
    <div className={`chat-bubble ${isVisible ? 'visible' : ''}`}>
      <div 
        className="prose dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
}; 