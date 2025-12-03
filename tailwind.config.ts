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
        emotion: {
          happiness: '#FFD700',
          sadness: '#4169E1',
          anxiety: '#FF6B6B',
          anger: '#DC143C',
          excitement: '#FF69B4',
          calmness: '#98D8C8',
        },
      },
    },
  },
  plugins: [],
};
export default config;
