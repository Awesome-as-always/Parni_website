import React from 'react';
import FloatingShareButton from './FloatingShareButton';

interface ShareButtonProps {
  title: string;
  description?: string;
  tags?: string[];
  shareBlurbs?: {
    twitter?: string;
    facebook?: string;
    linkedin?: string;
  };
}

const ShareButton: React.FC<ShareButtonProps> = ({ 
  title,
  description = '',
  tags = [],
  shareBlurbs = {}
}) => {
  return (
    <FloatingShareButton
      title={title}
      description={description}
      tags={tags}
      shareBlurbs={shareBlurbs}
    />
  );
};

export default ShareButton; 