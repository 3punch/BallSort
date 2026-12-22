import { defineConfig } from "vite";

export default defineConfig({
  // Automatic JSX runtime: components no longer need `import React`.
  esbuild: { jsx: "automatic" },
  // Arena preview hosts; only affects the dev server.
  server: { host: "0.0.0.0", allowedHosts: [".e2b.app"] },
  build: { target: "es2022", sourcemap: true },
});
