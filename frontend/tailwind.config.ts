import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#06090F",
          900: "#0A0E17",
          850: "#0D1322",
          800: "#111827",
          750: "#161F33",
          700: "#1E293B",
          600: "#334155",
        },
        sage: {
          500: "#0EA5E9",
          400: "#38BDF8",
          300: "#7DD3FC",
          accent: "#0284C7",
        },
        financial: {
          green: "#10B981",
          greenMuted: "rgba(16, 185, 129, 0.12)",
          red: "#EF4444",
          redMuted: "rgba(239, 68, 68, 0.12)",
          neutral: "#94A3B8",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
