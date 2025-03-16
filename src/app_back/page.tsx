// src/app/page.tsx
'use client';

import Link from 'next/link';
import { 
  FaGithub, 
  FaBook, 
  FaLaptopCode, 
  FaBolt, 
  FaSearch, 
  FaLightbulb,
  FaCode,
  FaRocket,
  FaPalette,
  FaChartLine
} from 'react-icons/fa';
import { motion } from 'framer-motion';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
  >
    <div className="text-blue-600 mb-4 text-3xl">{icon}</div>
    <h3 className="text-xl font-bold mb-3 text-gray-800">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </motion.div>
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
            <div className="text-center lg:text-left">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-gray-900"
              >
                <span className="block">Welcome to</span>
                <span className="block text-blue-600">Ian Derrington&apos;s World</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto lg:mx-0"
              >
                Exploring ideas at the intersection of technology, innovation, and human potential.
                Join me on a journey of discovery and continuous learning.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mt-10 flex flex-col sm:flex-row justify-center lg:justify-start gap-4"
              >
                <Link
                  href="/blog"
                  className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-300 shadow-lg hover:shadow-xl"
                >
                  Explore My Blog
                </Link>
                
              </motion.div>
            </div>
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
              icon={<FaLightbulb />}
              title="Innovative Research"
              description="Exploring breakthrough ideas and concepts at the frontier of technology and science."
            />
            <FeatureCard
              icon={<FaRocket />}
              title="Future Technologies"
              description="Insights into emerging technologies and their potential impact on our world and society."
            />
            <FeatureCard
              icon={<FaBook />}
              title="Thought Leadership"
              description="Articles and perspectives on important trends and developments in technology and beyond."
            />
            <FeatureCard
              icon={<FaCode />}
              title="Technical Expertise"
              description="Practical knowledge and solutions for complex technical challenges across various domains."
            />
            <FeatureCard
              icon={<FaLaptopCode />}
              title="Projects & Experiments"
              description="A showcase of personal and collaborative projects pushing the boundaries of what&apos;s possible."
            />
            <FeatureCard
              icon={<FaBolt />}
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