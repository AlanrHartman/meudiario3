import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./index.html",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FAFAF8",
        foreground: "#1A1A1A",
        serenity: "#5B8DEF",
        balance: "#7BC6A4",
        reflection: "#B39DDB",
        achievement: "#F4C95D",
      },
      borderRadius: {
        lg: "8px",
        md: "8px",
        sm: "6px",
      },
      boxShadow: {
        premium: "0 24px 70px rgba(51, 65, 85, 0.12)",
      },
    },
  },
  plugins: [animate],
};

export default config;
