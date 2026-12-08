import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "ZAVLEA_");
  const proxy = {
    "/api": {
      target: env.ZAVLEA_API_PROXY || "http://127.0.0.1:4000",
      changeOrigin: true,
      configure(server) {
        server.on("error", (_error, request, response) => {
          if (!response?.writeHead || response.headersSent || response.writableEnded || response.destroyed) return;
          const isRead = request.method === "GET" || request.method === "HEAD";
          response.writeHead(503, { "Content-Type": "application/json", "Cache-Control": "no-store", "Retry-After": "2" });
          response.end(JSON.stringify({ error: {
            code: isRead ? "NOT_READY" : "API_INTERRUPTED",
            message: isRead
              ? "The LMS API is starting or unavailable. Try again shortly."
              : "The connection was interrupted. Check whether the change was saved before trying again.",
          } }));
        });
      },
    },
  };
  const local = { host: "localhost", port: 5173, strictPort: true, proxy };
  return { plugins: [react(), tailwindcss()], server: local, preview: local, build: { sourcemap: false } };
});
