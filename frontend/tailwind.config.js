/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        tattoo: {
          dark: "#0a0a0a",
          gold: "#d4af37",
          maroon: "#4a0404",
          cream: "#f5f5f5",
          gray: "#1a1a1a"
        }
      }
    },
  },
  plugins: [],
};