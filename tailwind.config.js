/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#173F35",
          dark: "#102D26",
          light: "#23594B",
          tint: "#E8EFEA",
        },
        sage: {
          DEFAULT: "#A8BBA0",
          light: "#EEF3EB",
          dark: "#7F9677",
        },
        ivory: {
          DEFAULT: "#FAF9F6",
          warm: "#F3EFE8",
          stone: "#E6E2DA",
        },
        sunset: {
          DEFAULT: "#E58A54",
          dark: "#D1743D",
          tint: "#FDF1EA",
        },
        charcoal: "#202522",
        muted: "#777C77",
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 12px 36px -12px rgba(23, 63, 53, 0.12)",
        soft: "0 4px 20px -4px rgba(32, 37, 34, 0.06)",
        card: "0 1px 3px rgba(32, 37, 34, 0.04), 0 8px 24px -6px rgba(23, 63, 53, 0.08)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
