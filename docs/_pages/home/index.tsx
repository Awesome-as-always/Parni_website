import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { BlogPostProps } from '@/lib/getBlogPosts';
import { getCachedAllContent, Post } from '@/lib/content';
import { getContentDirectory } from '@/lib/content/filesystem';
import { loadConfig } from '@/lib/content/resolver';
import { SiteConfig } from '@/lib/types';
import yaml from 'js-yaml';
import fs from 'fs/promises';
import path from 'path';
import { PostMetadata } from '@/lib/content/types';

// Dynamically import components
const AnimatedHero = dynamic(() => import('@/components/home/AnimatedHero'), { ssr: true });
const FeatureCard = dynamic(() => import('@/components/home/FeatureCard'), { ssr: true });
const BlogCard = dynamic(() => import('@/components/BlogCard'), { ssr: true });

// SVG icons
const LightbulbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
  </svg>
);

// Add other icons as needed...

const ParticleBackground = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // Create particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 15000;
    const posArray = new Float32Array(particlesCount * 3);
    
    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 10;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    // Create material with custom shader
    const particlesMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = 2.0;
        }
      `,
      fragmentShader: `
        varying vec3 vPosition;
        void main() {
          float strength = distance(gl_PointCoord, vec2(0.5));
          strength = 1.0 - strength;
          strength = pow(strength, 3.0);
          vec3 color = mix(vec3(0.1, 0.1, 0.9), vec3(0.9, 0.1, 0.5), vPosition.z * 0.5 + 0.5);
          gl_FragColor = vec4(color, strength);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);
    camera.position.z = 3;

    // Mouse movement
    const mouse = {
      x: 0,
      y: 0,
      target: { x: 0, y: 0 }
    };

    const handleMouseMove = (event: MouseEvent) => {
      mouse.target.x = (event.clientX / window.innerWidth) - 0.5;
      mouse.target.y = (event.clientY / window.innerHeight) - 0.5;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Animation
    const animate = () => {
      requestAnimationFrame(animate);

      // Smooth mouse movement
      mouse.x += (mouse.target.x - mouse.x) * 0.05;
      mouse.y += (mouse.target.y - mouse.y) * 0.05;

      particlesMesh.rotation.y += 0.001;
      particlesMesh.rotation.x += mouse.y * 0.01;
      particlesMesh.rotation.y += mouse.x * 0.01;

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0" />;
};

// Featured Posts Carousel
const FeaturedPosts = ({ posts, title, description }: { posts: BlogPostProps[]; title: string; description: string }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % posts.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [posts.length]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{title}</h2>
        <p className="mt-4 text-xl text-gray-600 dark:text-gray-400">{description}</p>
      </div>
      <div className="relative">
        <div className="overflow-hidden">
          <motion.div
            className="flex"
            animate={{ x: `-${currentIndex * 100}%` }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {posts.map((post) => (
              <div key={post.slug} className="w-full flex-shrink-0 px-2">
                <BlogCard post={post} showDate={true} />
              </div>
            ))}
          </motion.div>
        </div>
        <div className="flex justify-center mt-4 gap-2">
          {posts.map((_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex
                  ? 'bg-blue-600 dark:bg-blue-400'
                  : 'bg-gray-300 dark:bg-gray-700'
              }`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

interface HomeContent {
  title: string;
  description: string;
  features: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  cta: {
    title: string;
    description: string;
    button: {
      text: string;
      link: string;
    };
  };
  featured_posts: {
    title: string;
    description: string;
    posts: Array<{
      slug: string;
      highlight: boolean;
    }>;
  };
}

interface HomePageProps {
  content: HomeContent;
  featuredPosts: BlogPostProps[];
}

export async function getStaticProps() {
  try {
    // Load content from YAML file
    const contentPath = path.join(process.cwd(), 'docs/home/content.yaml');
    const contentFile = await fs.readFile(contentPath, 'utf8');
    const content = yaml.load(contentFile) as HomeContent;

    // Get all posts
    const posts = await getCachedAllContent();
    const featuredPosts = posts
      .filter(post => !post.draft)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
      .map(post => ({
        slug: post.slug,
        title: post.title,
        date: post.date,
        content: post.content,
        htmlContent: post.htmlContent,
        excerpt: post.excerpt,
        description: post.description,
        categories: post.categories,
        bullets: post.bullets || [],
        draft: post.draft,
        path: post.path,
        childPosts: [],
        childSlugs: [],
        displayStyle: post.displayStyle || 'standard',
        hierarchicalSlug: post.hierarchicalSlug,
        coverImage: post.coverImage,
        author: post.author,
        authorImage: post.authorImage,
        authorBio: post.authorBio,
        readingTime: post.readingTime,
        tags: post.tags,
        parentSlug: post.parentSlug,
        sectionId: post.sectionId,
        sectionName: post.sectionName,
        isIndexFile: post.isIndexFile || false,
        originalPath: post.originalPath,
        hide: post.hide,
        show_bullets: post.show_bullets,
        key_points: post.key_points,
        shareBlurbs: post.shareBlurbs
      }));

    return {
      props: {
        content,
        featuredPosts
      }
    };
  } catch (error) {
    console.error('Error loading content:', error);
    return {
      notFound: true
    };
  }
}

export default function HomePage({ content, featuredPosts }: HomePageProps) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });
  
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) - 0.5,
        y: (e.clientY / window.innerHeight) - 0.5
      });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPosition({
        x: e.clientX,
        y: e.clientY
      });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const opacityProgress = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.5, 0]);

  return (
    <div ref={containerRef} className="min-h-screen">
      <ParticleBackground />
      
      {/* Custom cursor */}
      <motion.div
        className="fixed w-8 h-8 rounded-full border-2 border-white pointer-events-none z-50 mix-blend-difference"
        animate={{
          x: cursorPosition.x - 16,
          y: cursorPosition.y - 16,
          scale: 1,
        }}
        transition={{
          type: "spring",
          damping: 10,
          mass: 0.1,
          stiffness: 100
        }}
      />

      {/* Hero Section */}
      <div className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-900/50 to-gray-900 dark:from-transparent dark:via-gray-900/50 dark:to-gray-900" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-20 text-center px-4 max-w-4xl mx-auto"
        >
          <h1 className="text-6xl md:text-8xl font-black mb-6">
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              {content.title}
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-100">
            {content.description}
          </p>
          <Link
            href={content.cta.button.link}
            className="inline-block px-8 py-4 text-lg font-semibold text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-colors dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {content.cta.button.text} →
          </Link>
        </motion.div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 bg-white dark:bg-gray-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.features.map((feature, index) => (
              <FeatureCard
                key={index}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Featured Posts Section */}
      <div className="relative z-10 bg-gray-50 dark:bg-gray-800">
        <FeaturedPosts
          posts={featuredPosts}
          title={content.featured_posts.title}
          description={content.featured_posts.description}
        />
      </div>

      {/* CTA Section */}
      <div className="relative z-10 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900">
        <div className="max-w-3xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-4">{content.cta.title}</h2>
          <p className="text-xl text-blue-100 mb-8">{content.cta.description}</p>
          <Link
            href={content.cta.button.link}
            className="inline-block px-8 py-4 text-lg font-semibold text-blue-600 bg-white rounded-full hover:bg-blue-50 transition-colors"
          >
            {content.cta.button.text}
          </Link>
        </div>
      </div>
    </div>
  );
} 