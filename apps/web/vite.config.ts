import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// Keep API and Auth0 requests on the frontend origin. API_TARGET can select the
// legacy scan mock explicitly; GLB space navigation requires the Next.js API.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const target = env.API_TARGET || "http://127.0.0.1:3000";
  // `--mode demo` builds the view-only demo site (src/demo): it answers /api itself, so no proxy.
  const demo = mode === "demo";
  const proxy = demo ? undefined : { "/api": { target, changeOrigin: false }, "/auth": { target, changeOrigin: false } };
  return {
    plugins: [react(), tailwindcss()],
    define: demo ? { "import.meta.env.VITE_DEMO": JSON.stringify("1") } : {},
    optimizeDeps: { exclude: ["recast-navigation"] },
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
