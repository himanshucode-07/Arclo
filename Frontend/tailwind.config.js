/** @type {import('tailwindcss').Config} */
export default {
  // darkMode: 'class' matlab jab body ya html par 'dark' class laga do
  // tab poora app dark mode mein switch ho jaata hai
  darkMode: 'class',

  // content: Tailwind ko batao ki kaunsi files mein classes use ho rahi hain
  // taaki unused CSS remove ho sake (tree shaking)
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],

  theme: {
    extend: {

      // ─── COLORS ───────────────────────────────────────────────
      // Har color ke liye CSS variable use kiya hai
      // Iska fayda: dark/light mode mein sirf variable change karo
      colors: {

        // Brand primary: indigo-purple gradient feel
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1', // Main brand color
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },

        // Accent: electric blue for highlights, CTAs
        accent: {
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
        },

        // Surface colors: dark backgrounds, cards
        surface: {
          50:  '#f8fafc', // Light mode background
          100: '#f1f5f9', // Light mode card
          800: '#1e293b', // Dark mode card
          850: '#162032', // Dark mode elevated card
          900: '#0f172a', // Dark mode background
          950: '#080e1a', // Dark mode deepest bg
        },

        // Severity system: bug criticality ke liye
        severity: {
          critical: '#ef4444', // red-500
          high:     '#f97316', // orange-500
          medium:   '#eab308', // yellow-500
          low:      '#22c55e', // green-500
          info:     '#3b82f6', // blue-500
        },

        // Border colors
        border: {
          light:  '#e2e8f0', // Light mode
          dark:   '#1e293b', // Dark mode subtle
          darker: '#0f172a', // Dark mode strong
        },
      },

      // ─── FONTS ─────────────────────────────────────────────────
      fontFamily: {
        // Inter: UI text, headings, labels
        sans: ['Inter', 'system-ui', 'sans-serif'],
        // JetBrains Mono: code blocks, diffs, file paths
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },

      // ─── FONT SIZES ────────────────────────────────────────────
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }], // 10px
        'xs':  ['0.75rem',  { lineHeight: '1rem' }],     // 12px
        'sm':  ['0.875rem', { lineHeight: '1.25rem' }],  // 14px
        'base':['1rem',     { lineHeight: '1.5rem' }],   // 16px
        'lg':  ['1.125rem', { lineHeight: '1.75rem' }],  // 18px
        'xl':  ['1.25rem',  { lineHeight: '1.75rem' }],  // 20px
        '2xl': ['1.5rem',   { lineHeight: '2rem' }],     // 24px
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],  // 30px
        '4xl': ['2.25rem',  { lineHeight: '2.5rem' }],   // 36px
      },

      // ─── BORDER RADIUS ─────────────────────────────────────────
      borderRadius: {
        'sm':  '0.375rem',  // 6px  — small chips, badges
        'md':  '0.5rem',    // 8px  — inputs, small cards
        'lg':  '0.75rem',   // 12px — cards
        'xl':  '1rem',      // 16px — modals, large cards
        '2xl': '1.25rem',   // 20px — panels
        'full':'9999px',    // pill — tags, status chips
      },

      // ─── BOX SHADOW ────────────────────────────────────────────
      boxShadow: {
        // Dark mode shadows: glow effect instead of grey shadow
        'glow-sm':  '0 0 0 1px rgba(99,102,241,0.15), 0 1px 3px rgba(0,0,0,0.4)',
        'glow':     '0 0 0 1px rgba(99,102,241,0.2), 0 4px 16px rgba(0,0,0,0.5)',
        'glow-lg':  '0 0 0 1px rgba(99,102,241,0.25), 0 8px 32px rgba(0,0,0,0.6)',
        // Card shadow for dark surfaces
        'card':     '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.4)',
        'card-hover':'0 4px 20px rgba(0,0,0,0.5)',
        // Inset for pressed states
        'inner-sm': 'inset 0 1px 2px rgba(0,0,0,0.3)',
      },

      // ─── SPACING ───────────────────────────────────────────────
      // Tailwind ka default spacing kaafi achha hai
      // Sirf custom values add kar rahe hain jo frequently need honge
      spacing: {
        '18': '4.5rem',   // 72px
        '88': '22rem',    // 352px — sidebar width
        '112':'28rem',    // 448px
        '128':'32rem',    // 512px
      },

      // ─── ANIMATION ─────────────────────────────────────────────
      animation: {
        // Page transitions
        'fade-in':       'fadeIn 0.2s ease-out',
        'slide-in-left': 'slideInLeft 0.25s ease-out',
        'slide-in-up':   'slideInUp 0.2s ease-out',
        // Loading states
        'pulse-slow':    'pulse 2.5s cubic-bezier(0.4,0,0.6,1) infinite',
        'shimmer':       'shimmer 1.8s infinite',
        // Scan progress step
        'step-appear':   'stepAppear 0.3s ease-out',
      },

      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInLeft: {
          '0%':   { opacity: '0', transform: 'translateX(-12px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        stepAppear: {
          '0%':   { opacity: '0', transform: 'translateY(4px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },

      // ─── SCREENS (Breakpoints) ──────────────────────────────────
      screens: {
        'xs':  '480px',   // Small mobile
        'sm':  '640px',   // Mobile landscape
        'md':  '768px',   // Tablet
        'lg':  '1024px',  // Laptop
        'xl':  '1280px',  // Desktop (primary target)
        '2xl': '1536px',  // Large desktop
      },

      // ─── TRANSITION ────────────────────────────────────────────
      transitionDuration: {
        '0':   '0ms',
        '150': '150ms', // Hover states — snappy
        '250': '250ms', // Standard transitions
        '400': '400ms', // Page transitions
      },

      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },

  plugins: [],
}