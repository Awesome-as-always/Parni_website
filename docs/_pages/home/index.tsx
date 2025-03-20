import Link from 'next/link';
import dynamic from 'next/dynamic';

// Dynamically import components that use client-side functionality
const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });
const FeatureCard = dynamic(() => import('@/components/home/FeatureCard'), { ssr: true });

// SVG icons (you could also move these to a separate file)
const LightbulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
  </svg>
);

// Add other icons as needed...

// The actual page component
export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-blue-50 opacity-90" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative pt-16 pb-20 lg:pt-24 lg:pb-28">
            <AnimatedHero 
              title="Welcome"
              description="Exploring ideas at the intersection of technology, innovation, and human potential"
            />
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
              Discover What I Offer
            </h2>
            <p className="text-xl text-gray-600">
              From cutting-edge research to practical insights, my platform is designed to share knowledge
              and inspire innovation across multiple domains.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<LightbulbIcon />}
              title="Innovative Research"
              description="Exploring breakthrough ideas and concepts at the frontier of technology and science."
            />
            {/* Add other feature cards as needed */}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="max-w-3xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-extrabold text-white mb-8">
            Let&apos;s Connect
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Interested in collaboration, speaking engagements, or just want to share ideas? Reach out today.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-medium rounded-xl text-blue-600 bg-white hover:bg-blue-50 transition-colors duration-300"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 