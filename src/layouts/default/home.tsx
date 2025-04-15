import { FC, ComponentType } from 'react';
import dynamic from 'next/dynamic';

// Default components - these can be overridden
const FeatureCard = dynamic(() => import('@/components/home/FeatureCard'), { ssr: true });
const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });

export interface HomePageProps {
  hero?: ComponentType<any>;
  features?: ComponentType<any>;
  cta?: ComponentType<any>;
  // Additional props for customization
  className?: string;
  heroProps?: Record<string, unknown>;
  featuresProps?: Record<string, unknown>;
  ctaProps?: Record<string, unknown>;
}

export default function HomePage({
  hero: CustomHero = AnimatedHero,
  features: CustomFeatures,
  cta: CustomCTA,
  className = '',
  heroProps = {},
  featuresProps = {},
  ctaProps = {},
}: HomePageProps) {
  return (
    <div className={`min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 ${className}`}>
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-blue-50 dark:from-gray-800 dark:to-gray-900 opacity-90" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative pt-16 pb-20 lg:pt-24 lg:pb-28">
            <CustomHero {...heroProps} />
          </div>
        </div>
      </div>

      {/* Features Section - Only render if CustomFeatures is provided */}
      {CustomFeatures && (
        <div className="py-20 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <CustomFeatures {...featuresProps} />
          </div>
        </div>
      )}

      {/* CTA Section - Only render if CustomCTA is provided */}
      {CustomCTA && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900">
          <div className="max-w-3xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
            <CustomCTA {...ctaProps} />
          </div>
        </div>
      )}
    </div>
  );
} 