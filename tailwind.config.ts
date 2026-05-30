import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 18px 45px rgba(15, 23, 42, 0.08)"
      },
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d9edff",
          500: "#2771d8",
          600: "#1f5fb9",
          700: "#1d4f96"
        }
      }
    }
  },
  plugins: []
} satisfies Config;
