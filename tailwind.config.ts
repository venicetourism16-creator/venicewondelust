import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0B0D",
        charcoal: "#141417",
        ivory: "#FAF9F6",
        gold: {
          DEFAULT: "#C89B3C",
          soft: "#E2C98B",
          deep: "#A87C26",
        },
        crimson: {
          DEFAULT: "#C81E1E",
          dark: "#991B1B",
        },
      },
      fontFamily: {
        sans: ["var(--font-ibm-plex-arabic)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        page: "1240px",
      },
      boxShadow: {
        card: "0 18px 45px -30px rgba(11, 11, 13, 0.45)",
        panel: "0 30px 80px -50px rgba(11, 11, 13, 0.6)",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fade: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        rise: "rise 0.55s ease-out both",
        fade: "fade 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
