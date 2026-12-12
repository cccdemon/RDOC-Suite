import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// FP2_BASE is the public path prefix WITH trailing slash ("/fp2-test/" in
// production, "/" locally). The reverse proxy strips it before the request
// reaches the server, so only the browser-facing URLs carry it.
export default defineConfig({
  root: "src/web",
  base: process.env.FP2_BASE || "/",
  plugins: [react()],
  build: { outDir: "../../web-dist", emptyOutDir: true },
});
