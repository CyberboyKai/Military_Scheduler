import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Deep navy grays — DoD color palette tones
        gray: {
          700: "#1e3050",
          800: "#152539",
          850: "#0f1f35",
          900: "#0a1826",
          925: "#071320",
          950: "#050e1a",
        },
        // DoD eagle gold
        gold: {
          300: "#f5d472",
          400: "#f0c040",
          500: "#d4af37",
          600: "#b8952e",
          700: "#9b7c24",
          800: "#7a5e18",
          900: "#4a3c10",
          950: "#2c230a",
        },
        // US flag crimson — alert / high-weight
        crimson: {
          400: "#e8365d",
          500: "#bf0a30",
          600: "#9a0824",
          700: "#780618",
          900: "#3d0210",
          950: "#2a0110",
        },
      },
      fontFamily: {
        crimson: ["var(--font-crimson)", "Georgia", "Garamond", "serif"],
      },
      boxShadow: {
        "glow-gold":    "0 0 20px rgba(212, 175, 55, 0.3), 0 0 40px rgba(212, 175, 55, 0.1)",
        "glow-gold-sm": "0 0 8px rgba(212, 175, 55, 0.3)",
        "glow-navy":    "0 0 20px rgba(37, 67, 103, 0.5)",
        "glow-blue":    "0 0 20px rgba(53, 94, 146, 0.35)",
        "glow-crimson": "0 0 15px rgba(191, 10, 48, 0.3)",
        "inner-light":  "inset 0 1px 0 rgba(255, 255, 255, 0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
