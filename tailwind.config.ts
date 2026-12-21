import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        night: "#14110F",
        elevated: "#1C1815",
        wood: "#3A2A1F",
        amber: {
          DEFAULT: "#C48A4A",
          soft: "#D9A86C",
        },
        cream: "#F3E8D7",
        muted: "#B8A999",
        danger: "#C45C5C",
      },
      fontFamily: {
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
