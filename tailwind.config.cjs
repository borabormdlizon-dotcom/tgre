/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Inter'", "sans-serif"],
        body: ["'Poppins'", "sans-serif"],
      },
      colors: {
        bg: "#0a0a0f",
        card: "#11111a",
        border: "#1e1e2a",
        accent: "#a855f7",
        cyan: "#06d6a0",
        neonPurple: "#9f7aea",
        text: "#e8e8f0",
        muted: "#6b7280",
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      boxShadow: {
        card: "0 4px 20px rgba(0, 0, 0, 0.4)",
        glow: "0 0 30px rgba(168, 85, 247, 0.15)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}