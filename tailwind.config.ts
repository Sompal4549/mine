import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          maroon: "#650D1B",
          burgundy: "#4A101B",
          gold: "#C18A32",
          warmGold: "#D8A84E",
          ivory: "#ffffff",
          beige: "#f4f4f5",
          cream: "#fafaf9",
          cardBg: "#ffffff",
          text: "#241B19",
          muted: "#65564E",
          highlight: "#F8D261",
          border: "#e7e5e4",
          goldBorder: "rgba(193, 138, 50, 0.45)",
          darkMaroon: "#3B0811",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', '"Inter"', '"Lato"', "system-ui", "-apple-system", "sans-serif"],
        heading: ['"Cormorant Garamond"', '"Playfair Display"', "Georgia", "serif"],
        body: ['"Plus Jakarta Sans"', '"Inter"', '"Lato"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        'royal': '0 4px 15px -1px rgba(101, 13, 27, 0.08), 0 2px 6px -1px rgba(193, 138, 50, 0.12)',
        'royal-hover': '0 10px 25px -3px rgba(101, 13, 27, 0.15), 0 4px 10px -2px rgba(193, 138, 50, 0.2)',
        'focus-ring': '0 0 0 3px rgba(193, 138, 50, 0.35)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out forwards',
        'slide-up': 'slide-up 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
} satisfies Config;
