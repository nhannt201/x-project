import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/ui/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        // roboto: ["var(--font-roboto)"],
        // inter: ["var(--font-inter)"],
        // lora: ["var(--font-lora)"],
        // playfairDisplay: ["var(--font-playfairDisplay)"],
        // Oswald: ["Oswald, ui-serif"],
      },
    },
  },
  plugins: [require("tailwind-scrollbar")],
};
export default config;
