/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1C1230",
        plum: "#54309C",
        plumDark: "#3A1F73",
        sand: "#F6F3FB",
        gold: "#D8A33D",
        line: "#E3DCF2",
      },
      fontFamily: {
        arabic: ["Tajawal", "system-ui", "sans-serif"],
        latin: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
