// src/components/ScrollDepthTracker.tsx
'use client';

import React, { useEffect, useState } from 'react';

// Import the client logger
import { clientLogger } from '@/utils/clientLogger';

const ScrollDepthTracker: React.FC = () => {
  const [scrollPercentages, setScrollPercentages] = useState<number[]>([]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercentage = Math.round((scrollPosition / totalHeight) * 100);

      const thresholds = [25, 50, 75, 100];
      thresholds.forEach(threshold => {
        if (scrollPercentage >= threshold && !scrollPercentages.includes(threshold)) {
          setScrollPercentages(prev => [...prev, threshold]);
          // Track scroll depth for analytics
          clientLogger.info(`Reached ${threshold}% scroll depth`);
          
          // You could also send this to an analytics service
          // Example: analytics.track('scroll_depth', { depth: threshold });
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrollPercentages]);

  return null;
};

export default ScrollDepthTracker;