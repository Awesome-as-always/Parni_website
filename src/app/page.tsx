import Link from 'next/link';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';

// Dynamically import components that use client-side functionality
const FeatureCard = dynamic(() => import('@/components/home/FeatureCard'), { ssr: true });
const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });

export const metadata: Metadata = {
  title: 'Ian Derrington',
  description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
  openGraph: {
    title: 'Ian Derrington',
    description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
    url: '/',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Ian Derrington',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ian Derrington',
    description: 'Exploring ideas at the intersection of technology, innovation, and human potential',
    images: ['/images/og-image.jpg'],
  },
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

// SVG icons
const LightbulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
  </svg>
);

const RocketIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path>
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path>
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path>
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path>
  </svg>
);

const BookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  </svg>
);

const CodeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"></polyline>
    <polyline points="8 6 2 12 8 18"></polyline>
  </svg>
);

const LaptopIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2"></rect>
    <line x1="2" y1="20" x2="22" y2="20"></line>
  </svg>
);

const BoltIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
  </svg>
);

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-blue-50 opacity-90" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative pt-16 pb-20 lg:pt-24 lg:pb-28">
            <AnimatedHero />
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
            <FeatureCard
              icon={<RocketIcon />}
              title="Future Technologies"
              description="Insights into emerging technologies and their potential impact on our world and society."
            />
            <FeatureCard
              icon={<BookIcon />}
              title="Thought Leadership"
              description="Articles and perspectives on important trends and developments in technology and beyond."
            />
            <FeatureCard
              icon={<CodeIcon />}
              title="Technical Expertise"
              description="Practical knowledge and solutions for complex technical challenges across various domains."
            />
            <FeatureCard
              icon={<LaptopIcon />}
              title="Projects & Experiments"
              description="A showcase of personal and collaborative projects pushing the boundaries of what&apos;s possible."
            />
            <FeatureCard
              icon={<BoltIcon />}
              title="Rapid Prototyping"
              description="Methodologies and approaches for quickly testing and validating new ideas and concepts."
            />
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