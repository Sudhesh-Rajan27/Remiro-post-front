/// <reference types='vitest' />

import { lingui } from "@lingui/vite-plugin";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.VITE_BACKEND_PROXY_TARGET || env.VITE_BACKEND_URL || "http://localhost:4000";
  return {
    build: {
      sourcemap: true,
      emptyOutDir: true,
      outDir: "dist",
    },
    plugins: [
      react({
        babel: {
          plugins: ["macros"],
        },
      }),
      lingui(),
    ],
    define: {
      appVersion: JSON.stringify(process.env.npm_package_version),
      "process.env.API_KEY": JSON.stringify(env.GEMINI_API_KEY),
      "process.env.GEMINI_API_KEY": JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    server: {
      port: 5173,
      host: true,
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
    test: {
      globals: true,
      environment: "jsdom",
      include: ["src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    },
  };
});
