import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Относительный base: сборка открывается и с корня домена, и из подпапки GitHub Pages.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
