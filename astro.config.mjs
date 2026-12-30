// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // Base for the absolute URLs in the canonical link, the social preview and the sitemap.
  site: "https://florarun.es",
  integrations: [sitemap()],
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
