/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#131921",
          light: "#232f3e",
          hover: "#37475a",
        },
        accent: {
          DEFAULT: "#f3a847",
          light: "#febd69",
          dark: "#e08918",
        },
        link: "#007185",
        priceRed: "#B12704",
        success: "#067d62",
      },
      fontFamily: {
        sans: ["Amazon Ember", "Arial", "Helvetica", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 5px 0 rgba(213,217,217,.5)",
        cardHover: "0 4px 12px 0 rgba(0,0,0,.15)",
      },
    },
  },
  plugins: [],
};
