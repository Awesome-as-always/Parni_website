import { FC, ComponentType } from 'react';
import dynamic from 'next/dynamic';

// Default components - these can be overridden
const FeatureCard = dynamic(() => import('@/components/home/FeatureCard'), { ssr: true });
const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });

export interface HomePageProps {
  hero?: ComponentType<any>;
  features?: ComponentType<any>;
  featuredPosts?: ComponentType<any>;
  cta?: ComponentType<any>;
  // Additional props for customization
  className?: string;
  heroProps?: Record<string, unknown>;
  featuresProps?: Record<string, unknown>;
  featuredPostsProps?: Record<string, unknown>;
  ctaProps?: Record<string, unknown>;
}

export default function HomePage({
  hero: CustomHero = AnimatedHero,
  features: CustomFeatures,
  featuredPosts: CustomFeaturedPosts,
  cta: CustomCTA,
  className = '',
  heroProps = {},
  featuresProps = {},
  featuredPostsProps = {},
  ctaProps = {},
}: HomePageProps) {
  return (
    <div className={`min-h-screen w-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 ${className}`}>
      {/* Hero Section */}
      <div className="relative w-full overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-blue-50 dark:from-gray-800 dark:to-gray-900 opacity-90" />
        </div>
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="relative pt-0 pb-20 lg:pb-28">
            <CustomHero {...heroProps} />
          </div>
        </div>
      </div>

      {/* Features Section - Only render if CustomFeatures is provided */}
      {CustomFeatures && (
        <div className="py-20 w-full bg-gray-50 dark:bg-gray-900">
          <div className="w-full px-4 sm:px-6 lg:px-8">
            <CustomFeatures {...featuresProps} />
          </div>
        </div>
      )}

      {/* Featured Posts Section - Only render if CustomFeaturedPosts is provided */}
      {CustomFeaturedPosts && (
        <div className="w-full bg-white dark:bg-gray-800">
          <CustomFeaturedPosts {...featuredPostsProps} />
        </div>
      )}

      {/* CTA Section - Only render if CustomCTA is provided */}
      {CustomCTA && (
        <div className="w-full bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900">
          <div className="w-full text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
            <CustomCTA {...ctaProps} />
          </div>
        </div>
      )}
    </div>
  );
} 