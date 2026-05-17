import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "system-ui", "sans-serif"],
        display: ["Fraunces", "serif"]
      },
      colors: {
        ink: "#111827",
        mist: "#F7F6F2",
        clay: "#E7DCCF",
        pine: "#254336",
        sand: "#F0E6D8",
        accent: "#D97757"
      },
      boxShadow: {
        card: "0 20px 60px rgba(17, 24, 39, 0.08)"
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(37,67,54,0.08) 1px, transparent 0)"
      }
    }
  },
  plugins: []
} satisfies Config;
