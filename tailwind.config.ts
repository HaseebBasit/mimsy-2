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
          hover: "#B25333",
        },
        sage: {
          DEFAULT: "var(--accent-sage)",
          text: "#4D5E46",
        },
        espresso: "var(--text-espresso)",
        muted: "var(--text-muted)",
      },
      fontFamily: {
        serif: ["var(--font-fraunces)", "Fraunces", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "DM Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px rgba(35, 25, 21, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
