import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./providers/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f7ff",
          100: "#e7efff",
          200: "#cadbff",
          300: "#9fbfff",
          400: "#6c96ff",
          500: "#4468ff",
          600: "#2747f5",
          700: "#2038d8",
          800: "#2233ae",
          900: "#1f307f"
        }
      },
      boxShadow: {
        soft: "0 24px 64px rgba(15, 23, 42, 0.08)"
      },
      backgroundImage: {
        "mesh-gradient":
          "radial-gradient(circle at top left, rgba(68,104,255,0.18), transparent 28%), radial-gradient(circle at top right, rgba(16,185,129,0.14), transparent 24%), linear-gradient(180deg, #f8fbff 0%, #eef4ff 100%)"
      }
    }
  },
  plugins: []
};

export default config;
