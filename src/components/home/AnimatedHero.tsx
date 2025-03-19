'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const AnimatedHero = () => {
  return (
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
  );
};

export default AnimatedHero; 