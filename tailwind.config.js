/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#141c2c",
        secondary: "#64748b",
        surface: "#ffffff",
        "on-surface": "#0f172a",
        "outline-variant": "#e2e8f0",
        error: "#ef4444",
        "error-container": "#fee2e2",
        "surface-container-low": "#f8fafc",
        "surface-container-highest": "#f1f5f9",
      },
    },
  },
  plugins: [],
}
