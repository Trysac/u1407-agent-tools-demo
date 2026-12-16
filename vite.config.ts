import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// BASE_PATH sets the public path of the build: "/" locally and in the gates, "/<repository>/" for the GitHub
// Pages demo (.github/workflows/pages.yml). Factory-owned file: agents must not edit it.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
  preview: { port: 4173, strictPort: true },
});
