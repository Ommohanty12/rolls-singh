import { resolve } from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function adminTrailingSlashPlugin() {
  const redirectMiddleware = (req, res, next) => {
    if (req.url === "/admin") {
      res.writeHead(302, { Location: "/admin/" });
      res.end();
      return;
    }
    next();
  };
  return {
    name: "admin-trailing-slash",
    configureServer(server) {
      server.middlewares.use(redirectMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(redirectMiddleware);
    }
  };
}

export default defineConfig({
  plugins: [react(), adminTrailingSlashPlugin()],
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        admin: resolve(__dirname, "admin/index.html")
      },
      external: [/^https:\/\/www\.gstatic\.com\/firebasejs\//]
    }
  }
});
