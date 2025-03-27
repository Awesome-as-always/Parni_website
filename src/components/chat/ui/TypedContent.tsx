import React from 'react';

interface TypedContentProps {
  content: string;
  isDark: boolean;
}

export const TypedContent: React.FC<TypedContentProps> = ({
  content,
  isDark
}) => {
  return (
    <div
      className={`w-full p-6 rounded-xl ${
        isDark 
          ? 'bg-gray-800 text-gray-200' 
          : 'bg-gray-100 text-gray-900'
      }`}
    >
      <div 
        className="prose dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: content }} 
      />
    </div>
  );
};