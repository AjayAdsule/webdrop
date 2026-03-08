import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#090d12",
        panel: "#111720",
        line: "#2b3442",
        text: "#e5edf8",
        muted: "#8fa1b8",
        accent: "#14b8a6",
      },
    },
  },
  plugins: [],
};

export default config;
