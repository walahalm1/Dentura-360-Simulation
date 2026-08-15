import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dentura: {
          50: "#eef7ff",
          100: "#d9edff",
          200: "#b7dbff",
          300: "#8ec7ff",
          400: "#5aa9ff",
          500: "#318dff",
          600: "#166fe0",
          700: "#1359b3",
          800: "#134c90",
          900: "#133f75",
        },
      },
      boxShadow: {
        soft: "0 6px 24px rgba(0,0,0,0.08)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
}

export default config
