import type { Config } from "tailwindcss";

/**
 * DPDP NEXUS — Tailwind theme
 * -------------------------------------------------------------
 * Every colour is a semantic token backed by a CSS custom property
 * declared in src/styles/globals.css. Components must never use raw
 * hex values; they use these token names so light/dark and future
 * theming work without touching component code.
 */

const rgb = (v: string) => `rgb(var(${v}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/features/**/*.{ts,tsx}",
    "./src/layouts/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: rgb("--bg-canvas"),
        subtle: rgb("--bg-subtle"),
        sunken: rgb("--bg-sunken"),
        surface: {
          DEFAULT: rgb("--surface"),
          raised: rgb("--surface-raised"),
          inverse: rgb("--surface-inverse"),
        },
        line: {
          DEFAULT: rgb("--border"),
          strong: rgb("--border-strong"),
          subtle: rgb("--border-subtle"),
        },
        ink: {
          DEFAULT: rgb("--text-primary"),
          secondary: rgb("--text-secondary"),
          tertiary: rgb("--text-tertiary"),
          inverse: rgb("--text-inverse"),
        },
        saffron: rgb("--accent-saffron"),
        burnt: rgb("--accent-burnt"),
        copper: rgb("--accent-copper"),
        emerald: rgb("--accent-emerald"),
        lime: rgb("--accent-lime"),
        gold: rgb("--accent-gold"),
        risk: {
          critical: rgb("--risk-critical"),
          high: rgb("--risk-high"),
          medium: rgb("--risk-medium"),
          low: rgb("--risk-low"),
          resolved: rgb("--risk-resolved"),
          none: rgb("--risk-none"),
        },
        ai: {
          DEFAULT: rgb("--ai"),
          soft: rgb("--ai-soft"),
        },
        evidence: rgb("--evidence"),
        focusring: rgb("--focus"),
        chart: {
          1: rgb("--chart-1"),
          2: rgb("--chart-2"),
          3: rgb("--chart-3"),
          4: rgb("--chart-4"),
          5: rgb("--chart-5"),
          6: rgb("--chart-6"),
          7: rgb("--chart-7"),
          8: rgb("--chart-8"),
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.04em" }],
        xs: ["0.75rem", { lineHeight: "1.125rem" }],
        sm: ["0.8125rem", { lineHeight: "1.25rem" }],
        base: ["0.9375rem", { lineHeight: "1.6" }],
        lg: ["1.0625rem", { lineHeight: "1.6" }],
        xl: ["1.25rem", { lineHeight: "1.45" }],
        "2xl": ["1.5rem", { lineHeight: "1.3" }],
        "3xl": ["1.9375rem", { lineHeight: "1.2" }],
        "4xl": ["2.5rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "5xl": ["3.25rem", { lineHeight: "1.04", letterSpacing: "-0.025em" }],
        "6xl": ["4.25rem", { lineHeight: "0.98", letterSpacing: "-0.03em" }],
        "7xl": ["5.5rem", { lineHeight: "0.95", letterSpacing: "-0.035em" }],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        DEFAULT: "10px",
        md: "10px",
        lg: "14px",
        xl: "20px",
        "2xl": "28px",
        "3xl": "36px",
      },
      boxShadow: {
        xs: "0 1px 2px rgb(var(--shadow-rgb) / 0.05)",
        sm: "0 1px 3px rgb(var(--shadow-rgb) / 0.06), 0 1px 2px rgb(var(--shadow-rgb) / 0.04)",
        DEFAULT: "0 2px 8px rgb(var(--shadow-rgb) / 0.07), 0 1px 3px rgb(var(--shadow-rgb) / 0.05)",
        md: "0 6px 18px rgb(var(--shadow-rgb) / 0.08), 0 2px 6px rgb(var(--shadow-rgb) / 0.05)",
        lg: "0 14px 38px rgb(var(--shadow-rgb) / 0.11), 0 4px 12px rgb(var(--shadow-rgb) / 0.06)",
        xl: "0 28px 70px rgb(var(--shadow-rgb) / 0.16), 0 8px 22px rgb(var(--shadow-rgb) / 0.08)",
        glow: "0 0 0 1px rgb(var(--accent-saffron) / 0.28), 0 8px 30px rgb(var(--accent-saffron) / 0.16)",
        inset: "inset 0 1px 0 rgb(255 255 255 / 0.5)",
      },
      spacing: {
        "4.5": "1.125rem",
        "18": "4.5rem",
        "22": "5.5rem",
        "30": "7.5rem",
      },
      maxWidth: {
        prose: "68ch",
        shell: "1440px",
        content: "1180px",
      },
      transitionTimingFunction: {
        entrance: "cubic-bezier(0.16, 1, 0.3, 1)",
        exit: "cubic-bezier(0.4, 0, 1, 1)",
        standard: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "220ms",
        slow: "320ms",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translate3d(0,10px,0)" },
          to: { opacity: "1", transform: "translate3d(0,0,0)" },
        },
        "pulse-ring": {
          "0%": { opacity: "0.45", transform: "scale(0.9)" },
          "70%": { opacity: "0", transform: "scale(1.5)" },
          "100%": { opacity: "0", transform: "scale(1.5)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "dash-flow": {
          to: { strokeDashoffset: "-24" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 420ms cubic-bezier(0.16,1,0.3,1) both",
        "pulse-ring": "pulse-ring 2600ms cubic-bezier(0.4,0,0.2,1) infinite",
        shimmer: "shimmer 1600ms infinite",
        "dash-flow": "dash-flow 900ms linear infinite",
        "spin-slow": "spin-slow 22s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
