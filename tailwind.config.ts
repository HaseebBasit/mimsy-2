import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "var(--bg-cream)",
        blush: "var(--bg-blush)",
        peach: "var(--border-peach)",
        card: "var(--bg-card)",
        terracotta: {
          DEFAULT: "var(--accent-terracotta)",
          hover: "#7C0C1F",
        },
        sage: {
          DEFAULT: "var(--accent-sage)",
          text: "#1D5B3F",
        },
        espresso: "var(--text-espresso)",
        muted: "var(--text-muted)",
      },
      fontFamily: {
        serif: ["var(--font-display)", "Dela Gothic One", "Arial Black", "sans-serif"],
        sans: ["var(--font-body)", "Instrument Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px rgba(36, 10, 18, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
