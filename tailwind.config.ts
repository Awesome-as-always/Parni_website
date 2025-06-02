import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      screens: {
        'xs': '475px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      spacing: {
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-top': 'env(safe-area-inset-top)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: 'inherit',
            a: {
              color: '#3182ce',
              textDecoration: 'none',
              '&:hover': {
                color: '#2c5282',
                textDecoration: 'underline',
              },
            },
            'h1,h2,h3,h4,h5,h6': {
              color: 'inherit',
              fontWeight: '700',
              lineHeight: '1.3',
            },
            h1: {
              fontSize: '2.25rem',
              '@screen sm': {
                fontSize: '2.5rem',
              },
              '@screen md': {
                fontSize: '3rem',
              },
            },
            h2: {
              fontSize: '1.875rem',
              '@screen sm': {
                fontSize: '2.25rem',
              },
              '@screen md': {
                fontSize: '2.5rem',
              },
            },
            h3: {
              fontSize: '1.5rem',
              '@screen sm': {
                fontSize: '1.875rem',
              },
              '@screen md': {
                fontSize: '2rem',
              },
            },
            h4: {
              fontSize: '1.25rem',
              '@screen sm': {
                fontSize: '1.5rem',
              },
            },
            p: {
              marginBottom: '1rem',
              lineHeight: '1.6',
              wordWrap: 'break-word',
              hyphens: 'auto',
              '@screen sm': {
                lineHeight: '1.7',
              },
            },
            img: {
              maxWidth: '100%',
              height: 'auto',
              borderRadius: '0.5rem',
            },
            code: {
              color: '#805ad5',
              backgroundColor: '#f7fafc',
              padding: '0.125rem 0.25rem',
              borderRadius: '0.25rem',
              fontSize: '0.875em',
            },
            'code::before': {
              content: '""',
            },
            'code::after': {
              content: '""',
            },
            pre: {
              overflowX: 'auto',
              borderRadius: '0.5rem',
              code: {
                backgroundColor: 'transparent',
                padding: '0',
              },
            },
            blockquote: {
              borderLeftWidth: '4px',
              borderLeftColor: '#e2e8f0',
              paddingLeft: '1rem',
              fontStyle: 'italic',
              marginLeft: '0',
              marginRight: '0',
            },
            'blockquote p:first-of-type::before': { content: 'none' },
            'blockquote p:last-of-type::after': { content: 'none' },
            table: {
              width: '100%',
              overflowX: 'auto',
              display: 'block',
              whiteSpace: 'nowrap',
              '@screen md': {
                display: 'table',
                whiteSpace: 'normal',
              },
            },
            'th, td': {
              padding: '0.5rem',
              textAlign: 'left',
              borderBottom: '1px solid #e2e8f0',
            },
            ul: {
              paddingLeft: '1.5rem',
            },
            ol: {
              paddingLeft: '1.5rem',
            },
            li: {
              marginBottom: '0.5rem',
            },
          },
        },
        sm: {
          css: {
            fontSize: '1rem',
            lineHeight: '1.6',
          },
        },
        lg: {
          css: {
            fontSize: '1.125rem',
            lineHeight: '1.7',
            '@screen sm': {
              fontSize: '1.25rem',
            },
          },
        },
        xl: {
          css: {
            fontSize: '1.25rem',
            lineHeight: '1.7',
            '@screen sm': {
              fontSize: '1.375rem',
            },
          },
        },
      },
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
      fontFamily: {
        sans: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
      },
      maxWidth: {
        'prose': '65ch',
        'prose-sm': '55ch',
        'prose-lg': '75ch',
        'prose-xl': '85ch',
      },
      keyframes: {
        blob: {
          '0%': {
            transform: 'translate(0px, 0px) scale(1)',
          },
          '33%': {
            transform: 'translate(30px, -50px) scale(1.1)',
          },
          '66%': {
            transform: 'translate(-20px, 20px) scale(0.9)',
          },
          '100%': {
            transform: 'translate(0px, 0px) scale(1)',
          },
        },
        'fade-in': {
          '0%': {
            opacity: '0',
          },
          '100%': {
            opacity: '1',
          },
        },
        'slide-up': {
          '0%': {
            transform: 'translateY(100%)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },
        'slide-down': {
          '0%': {
            transform: 'translateY(-100%)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },
      },
      animation: {
        blob: 'blob 7s infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.3s ease-out',
        'slide-down': 'slide-down 0.3s ease-out',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
  corePlugins: {
    // Ensure all core utilities are available
    container: true,
  },
};

export default config;