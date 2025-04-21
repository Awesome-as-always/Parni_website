'use client';

import { ReactNode, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import * as THREE from 'three';

interface AnimatedHeroProps {
  title: ReactNode;
  description: string;
  cta?: {
    text: string;
    link: string;
  };
}

const PlasmaField = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Store mountRef.current in a variable to avoid cleanup issues
    const mount = mountRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const plasmaMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        uniform vec2 uResolution;
        varying vec2 vUv;

        #define NUM_OCTAVES 5

        float rand(vec2 n) { 
          return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
        }

        float noise(vec2 p) {
          vec2 ip = floor(p);
          vec2 u = fract(p);
          u = u*u*(3.0-2.0*u);
          float res = mix(
            mix(rand(ip), rand(ip+vec2(1.0,0.0)), u.x),
            mix(rand(ip+vec2(0.0,1.0)), rand(ip+vec2(1.0,1.0)), u.x), u.y);
          return res*res;
        }

        float fbm(vec2 x) {
          float v = 0.0;
          float a = 0.5;
          vec2 shift = vec2(100);
          mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.50));
          
          for (int i = 0; i < NUM_OCTAVES; ++i) {
            v += a * noise(x);
            x = rot * x * 2.0 + shift;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = vUv;
          vec2 mouse = uMouse;
          float time = uTime * 0.2;

          // Calculate distance from mouse with proper aspect ratio correction
          float aspect = uResolution.x / uResolution.y;
          vec2 mousePos = vec2(mouse.x, mouse.y);
          vec2 uvPos = vec2(uv.x, uv.y);
          
          // Adjust coordinates for aspect ratio
          uvPos.x *= aspect;
          mousePos.x *= aspect;
          
          float mouseDist = length(uvPos - mousePos);

          // Base plasma pattern
          vec2 baseUV = uv * 3.0;
          float f = fbm(baseUV + vec2(time * 0.5));
          
          // Create distortion based on mouse position
          float distortion = exp(-mouseDist * 4.0);
          vec2 distortedUV = baseUV + normalize(uvPos - mousePos) * distortion;
          
          // Generate plasma waves
          vec2 q = vec2(
            fbm(distortedUV + 0.1 * time),
            fbm(distortedUV + vec2(1.0) - 0.1 * time)
          );
          
          vec2 r = vec2(
            fbm(distortedUV + 4.0 * q + 0.15 * time),
            fbm(distortedUV + 4.0 * q - 0.126 * time)
          );
          
          float pattern = fbm(distortedUV + r);
          
          // Color palette
          vec3 color1 = vec3(0.1, 0.3, 0.9);    // Deep blue
          vec3 color2 = vec3(0.0, 0.5, 0.8);    // Ocean blue
          vec3 color3 = vec3(0.0, 0.8, 0.9);    // Bright cyan
          vec3 color4 = vec3(0.6, 0.1, 0.8);    // Royal purple
          
          // Mix colors based on pattern and mouse influence
          vec3 color = mix(
            mix(color1, color2, pattern),
            mix(color3, color4, r.x),
            clamp(pattern * 2.0 + distortion, 0.0, 1.0)
          );
          
          // Add centered glow around mouse
          float glow = smoothstep(0.2, 0.0, mouseDist);
          vec3 glowColor = mix(vec3(0.6, 0.8, 1.0), vec3(0.9, 0.6, 1.0), sin(time) * 0.5 + 0.5);
          color = mix(color, glowColor, glow * 0.7);
          
          // Enhance contrast
          color = pow(color, vec3(0.8));
          
          // Add subtle pulsing
          float pulse = sin(time * 1.5) * 0.5 + 0.5;
          color *= 1.0 + pulse * 0.2;
          
          gl_FragColor = vec4(color, 0.95);
        }
      `,
      transparent: true,
    });

    // Create a full-screen quad
    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, plasmaMaterial);
    scene.add(mesh);

    // Enhanced mouse interaction with proper coordinate conversion
    const handleMouseMove = (event: MouseEvent) => {
      const rect = mountRef.current?.getBoundingClientRect();
      if (!rect) return;
      
      // Calculate normalized coordinates relative to the container
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1.0 - (event.clientY - rect.top) / rect.height;
      
      plasmaMaterial.uniforms.uMouse.value.set(x, y);
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Animation
    const clock = new THREE.Clock();
    const animate = () => {
      plasmaMaterial.uniforms.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      renderer.setSize(width, height);
      plasmaMaterial.uniforms.uResolution.value.set(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" />;
};

const AnimatedHero = ({ title, description, cta }: AnimatedHeroProps) => {
  return (
    <div className="relative w-full">
      {/* Hero Section */}
      <div className="relative h-screen w-full overflow-hidden mt-[-100px] pt-[64px]">
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/40 z-[1]" />
        <PlasmaField />

        {/* Hero Content */}
        <div className="absolute inset-0 z-[2] flex items-center justify-center">
          <div className="w-full px-4 sm:px-6 lg:px-8">
            <div className="text-center welcome-text">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="relative"
              >
                <div className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/80 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                  {title}
                </div>
              </motion.div>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                className="mt-6 text-lg sm:text-xl md:text-2xl text-white/90 font-medium mx-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
              >
                {description}
              </motion.p>

              {cta && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
                  className="mt-10"
                >
                  <Link
                    href={cta.link}
                    className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-medium overflow-hidden rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all duration-500 border border-white/20 hover:border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]"
                  >
                    <span className="relative text-white/90 group-hover:text-white flex items-center">
                      {cta.text}
                      <svg className="ml-2 h-5 w-5 transform group-hover:translate-x-1 transition-transform" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </Link>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-12 left-1/2 transform -translate-x-1/2 z-[2] flex flex-col items-center"
        >
          <motion.p
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-white text-sm mb-2 font-medium"
          >
            Scroll to explore
          </motion.p>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-8 h-12 rounded-full border-2 border-white/50 flex items-start justify-center p-1"
          >
            <motion.div
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2 h-3 bg-white/70 rounded-full"
            />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default AnimatedHero; 