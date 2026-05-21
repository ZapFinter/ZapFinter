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
        background: "#f8f9fa",
        foreground: "#1a1c1e",
        primary: "#0066ff",
        secondary: "#5f6368",
        outline: "#dadce0",
        "outline-variant": "#eeeeee",
        surface: "#ffffff",
        "on-surface": "#1a1c1e",
        "surface-container-low": "#f1f3f4",
        "surface-container-highest": "#e8eaed",
        error: "#d93025",
        "error-container": "#fce8e6",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
