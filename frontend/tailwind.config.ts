import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f4f7fb",
          100: "#e8eef6",
          200: "#ccd9ea",
          300: "#9fb8d6",
          400: "#6c92be",
          500: "#4a74a8",
          600: "#385d8f",
          700: "#2f4c75",
          800: "#2a4062",
          900: "#0f2744",
          950: "#0a1a2e",
        },
        emerald: {
          accent: "#10b981",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(15, 39, 68, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
