import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/ui/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
    },
    fontFamily: {
      // sans: ["system-ui", "ui-sans-serif", "sans-serif", "DejaVu Sans"],
    },
  },
  plugins: [require("tailwind-scrollbar")],
};
export default config;
