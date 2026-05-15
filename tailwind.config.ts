import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18211f",
        mist: "#eef4ef",
        moss: "#426456",
        copper: "#b76d3b"
      }
    }
  },
  plugins: []
};

export default config;
