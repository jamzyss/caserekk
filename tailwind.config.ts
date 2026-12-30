import type { Config } from "tailwindcss";

/**
 * Token koloru z kanałów RGB (<alpha-value>), dzięki czemu działają modyfikatory
 * przezroczystości typu bg-surface-2/60. Wartości RGB żyją wyłącznie w :root.
 */
const rgbVar = (name: string) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

/**
 * Tokeny kolorów są zdefiniowane w app/globals.css (:root).
 * Tailwind tylko mapuje je na klasy — komponenty nie używają wartości hex.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: rgbVar("bg-base"),
        "surface-1": rgbVar("bg-surface-1"),
        "surface-2": rgbVar("bg-surface-2"),
        "surface-3": rgbVar("bg-surface-3"),
        line: rgbVar("border-line"),
        strong: rgbVar("border-strong"),
        primary: rgbVar("text-primary"),
        secondary: rgbVar("text-secondary"),
        muted: rgbVar("text-muted"),
        meta: rgbVar("text-meta"),
        accent: {
          DEFAULT: rgbVar("accent"),
          hover: rgbVar("accent-hover"),
          pressed: rgbVar("accent-pressed"),
          soft: "var(--accent-soft)",
          border: "var(--accent-border)",
        },
        "accent-2": {
          DEFAULT: rgbVar("accent-2"),
          soft: "var(--accent-2-soft)",
          border: "var(--accent-2-border)",
        },
        rarity: {
          milspec: rgbVar("rarity-milspec"),
          restricted: rgbVar("rarity-restricted"),
          classified: rgbVar("rarity-classified"),
          covert: rgbVar("rarity-covert"),
          gold: rgbVar("rarity-gold"),
        },
        success: rgbVar("success"),
        warning: rgbVar("warning"),
        danger: rgbVar("danger"),
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
      },
      maxWidth: {
        prose: "70ch",
      },
      keyframes: {
        "reveal-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "none" },
        },
      },
      animation: {
        "reveal-up": "reveal-up var(--dur-reveal) var(--ease-out) both",
      },
    },
  },
  plugins: [],
};
export default config;
