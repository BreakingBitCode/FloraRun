// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // Fonts are downloaded at build time and served from our own domain (no Google CDN requests).
  fonts: [
    {
      name: "Big Shoulders Display",
      cssVariable: "--font-big-shoulders",
      provider: fontProviders.fontsource(),
      weights: [700, 900],
      styles: ["normal"],
      subsets: ["latin"],
    },
    {
      name: "Barlow",
      cssVariable: "--font-barlow",
      provider: fontProviders.fontsource(),
      weights: [400, 600],
      styles: ["normal"],
      subsets: ["latin"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
