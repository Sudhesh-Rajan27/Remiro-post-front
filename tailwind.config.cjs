/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx,html}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border: "hsl(var(--border))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          accent: "hsl(var(--primary-accent))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          accent: "hsl(var(--secondary-accent))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        error: {
          DEFAULT: "hsl(var(--error))",
          accent: "hsl(var(--error-accent))",
          foreground: "hsl(var(--error-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          accent: "hsl(var(--info-accent))",
          foreground: "hsl(var(--info-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          accent: "hsl(var(--success-accent))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          accent: "hsl(var(--warning-accent))",
          foreground: "hsl(var(--warning-foreground))",
        },

        phoenix: "#D65A5A",
        dawn: "#FAB073",
        dusty: "#F5C369",
        smoked: "#5C5F66",
        "text-prim": "#5C5F66",
        "text-sec": "#8A8D94",
        "base-bg": "#F9F7F5",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Alegreya", "serif"],
        body: ["Lato", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "blob-float": {
          "0%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(60px, -40px, 0) scale(1.05)" },
          "66%": { transform: "translate3d(-40px, 50px, 0) scale(0.95)" },
          "100%": { transform: "translate3d(0, 0, 0) scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-20px)" },
        },
        liquid: {
          "0%, 100%": { borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%" },
          "50%": { borderRadius: "30% 60% 70% 40% / 50% 60% 30% 60%" },
        },
        neuro_pulse: {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "25%": { opacity: "0.6", transform: "scale(1.02)" },
          "50%": { opacity: "0.8", transform: "scale(1.08)" },
          "75%": { opacity: "0.5", transform: "scale(1.03)" },
        },
        drift_slow: {
          "0%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
          "33%": { transform: "translate(30px, -50px) rotate(5deg) scale(1.05)" },
          "66%": { transform: "translate(-20px, 20px) rotate(-5deg) scale(0.95)" },
          "100%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "blob-float-slow": "blob-float 22s ease-in-out infinite",
        "blob-float-slower": "blob-float 34s ease-in-out infinite",
        "spin-slow": "spin 20s linear infinite",
        "float-slow": "float 8s ease-in-out infinite",
        liquid: "liquid 8s ease-in-out infinite",
        "neuro-pulse": "neuro_pulse 15s ease-in-out infinite",
        "drift-slow": "drift_slow 25s ease-in-out infinite",
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
    require("@tailwindcss/container-queries"),
  ],
};

