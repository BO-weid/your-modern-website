import type { Config } from "tailwindcss";
import defaultColors from "tailwindcss/colors";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
        display: ['Sora', 'Inter', 'sans-serif'],
        // Additif Ascension (sous-app) : cursive « Caveat » (annotations
        // manuscrites). Le site principal n'utilise jamais `font-caveat`.
        // NB : `font-display` d'Ascension doit rendre Playfair, mais ce token
        // reste Sora pour le site principal → l'override Playfair est SCOPÉ en
        // CSS (`.ascension-root .font-display`, cf. src/index.css), pas ici.
        caveat: ['Caveat', 'cursive'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        navy: {
          // Clé AJOUTÉE pour Ascension (le site principal n'avait pas de
          // `navy.DEFAULT`). Les clés `deep`/`medium` du site principal ne
          // sont PAS touchées.
          DEFAULT: "#0e2336",
          deep: "hsl(var(--navy-deep))",
          medium: "hsl(var(--navy-medium))",
        },
        gold: {
          DEFAULT: "hsl(var(--gold))",
          light: "hsl(var(--gold-light))",
        },
        cream: {
          DEFAULT: "hsl(var(--cream))",
          muted: "hsl(var(--cream-muted))",
          // Clé AJOUTÉE pour Ascension (`cream-dark`). Les clés
          // `DEFAULT`/`muted` du site principal ne sont PAS touchées.
          dark: "#ece4d6",
        },
        // ===== Charte Ascension (sous-app) =====
        // Le site principal utilise déjà la palette Tailwind par défaut
        // `orange-50…950` (≈195 occurrences). On la PRÉSERVE (spread) et on
        // ajoute seulement les clés d'Ascension (`orange` DEFAULT / `orange-light`
        // / `orange-deep`) → aucun impact sur les pages existantes.
        orange: {
          ...defaultColors.orange,
          DEFAULT: "#e77e23",
          light: "#efa15d",
          deep: "#c56816",
        },
        // `bordeaux` n'existe nulle part dans le site principal : ajout 100 % neuf.
        bordeaux: {
          DEFAULT: "#7a2e3a",
          light: "#99404d",
          deep: "#5c212b",
        },
        "section-light": {
          bg: "hsl(var(--section-light-bg))",
          fg: "hsl(var(--section-light-fg))",
          muted: "hsl(var(--section-light-muted))",
        },
        "button-soft": {
          DEFAULT: "hsl(var(--button-soft))",
          hover: "hsl(var(--button-soft-hover))",
          foreground: "hsl(var(--button-soft-foreground))",
        },
        "button-light": {
          DEFAULT: "hsl(var(--button-light))",
          hover: "hsl(var(--button-light-hover))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(40px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "marquee-left": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-right": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.8s ease-out forwards",
        "fade-in": "fade-in 0.6s ease-out forwards",
        shimmer: "shimmer 2s infinite",
        "marquee-left": "marquee-left linear infinite",
        "marquee-right": "marquee-right linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
