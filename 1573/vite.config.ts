import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  base: "/poidh-base-bounties/1573/",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    emptyDir: true,
  },
});