/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        bg: {
          primary: "#0B0D11",
          secondary: "#12151C",
          tertiary: "#1A1E28",
          card: "#161A24",
          hover: "#1E2333",
        },
        border: {
          DEFAULT: "#252A38",
          strong: "#343B52",
        },
        accent: {
          cyan: "#06B6D4",
          teal: "#14B8A6",
          glow: "rgba(6,182,212,0.15)",
        },
        text: {
          primary: "#F0F2F8",
          secondary: "#8B95B0",
          muted: "#525D75",
        },
        priority: {
          low: "#22D3EE",
          medium: "#F59E0B",
          high: "#F97316",
          urgent: "#EF4444",
        },
        status: {
          pending: "#6B7280",
          in_progress: "#3B82F6",
          completed: "#10B981",
          cancelled: "#6B7280",
        },
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(6,182,212,0.25)",
        "glow-sm": "0 0 10px rgba(6,182,212,0.15)",
        "card": "0 2px 20px rgba(0,0,0,0.4)",
        "card-hover": "0 4px 30px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "noise": "url('/noise.svg')",
      },
      animation: {
        "slide-in-right": "slideInRight 0.3s ease-out",
        "slide-in-up": "slideInUp 0.25s ease-out",
        "fade-in": "fadeIn 0.2s ease-out",
        "pulse-glow": "pulseGlow 2s cubic-bezier(0.4,0,0.6,1) infinite",
      },
      keyframes: {
        slideInRight: {
          "0%": { transform: "translateX(100%)", opacity: 0 },
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        slideInUp: {
          "0%": { transform: "translateY(20px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(6,182,212,0.15)" },
          "50%": { boxShadow: "0 0 20px rgba(6,182,212,0.35)" },
        },
      },
    },
  },
  plugins: [],
};
