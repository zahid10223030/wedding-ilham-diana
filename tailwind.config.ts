import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        night: "#15110E",
        elevated: "#1C1815",
        wood: "#3A2A1F",
        amber: {
          DEFAULT: "#C48A4A",
          soft: "#D9A86C",
        },
        cream: "#EADFC8",
        "cream-2": "#C9BCA4",
        muted: "#C9BCA4",
        paper: "#F6EEDD",
        "paper-2": "#EBDFC6",
        ink: "#2B2118",
        "muted-ink": "#5A4F40",
        gold: "#A97C3D",
        seal: "#8A5A2B",
        danger: "#C45C5C",
      },
      fontFamily: {
        hand: ["var(--font-hand)", "Segoe Script", "Bradley Hand", "cursive"],
        script: ["var(--font-script)", "Segoe Script", "Brush Script MT", "cursive"],
        display: ["var(--font-display)", "Georgia", "Times New Roman", "serif"],
        body: ["var(--font-body)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      boxShadow: {
        warm: "0 18px 50px -20px rgba(196, 138, 74, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
