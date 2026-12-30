import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";
import { componentTagger } from "lovable-tagger";
import {
  handleAdminLogin,
  handleGetAdminData,
  handleUpdatePasscode,
} from "./server/adminBackend";

/**
 * Automatically strips URL-breaking characters (#, ?, %) from asset filenames
 * in src/assets so Pinterest/social downloads never break Vite's import.meta.glob.
 */
function sanitizeAssetFilename(filePath: string): void {
  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const base = path.basename(filePath, ext);
  if (!/[#?%]/.test(base)) return;

  const cleanBase = base.replace(/[#?%]+/g, " ").replace(/\s+/g, " ").trim() || `poster_${Date.now()}`;
  let target = path.join(dir, `${cleanBase}${ext}`);
  let n = 1;
  while (fs.existsSync(target) && target !== filePath) {
    target = path.join(dir, `${cleanBase}_${n++}${ext}`);
  }
  try {
    fs.renameSync(filePath, target);
  } catch {
    // Ignore transient lock while OS finishes writing file
  }
}

function sanitizeAssetTree(dir: string): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) sanitizeAssetTree(full);
    else if (entry.isFile()) sanitizeAssetFilename(full);
  }
}

function walloraAssetSanitizerPlugin(): Plugin {
  const assetsDir = path.resolve(__dirname, "./src/assets");
  return {
    name: "wallora-asset-sanitizer",
    buildStart() {
      sanitizeAssetTree(assetsDir);
    },
    configureServer(server) {
      sanitizeAssetTree(assetsDir);
      server.watcher.on("add", (file) => {
        if (file.startsWith(assetsDir)) sanitizeAssetFilename(file);
      });
    },
  };
}

function walloraAdminApiPlugin(): Plugin {
  return {
    name: "wallora-admin-api",
    configureServer(server) {
      server.middlewares.use("/api/admin/", (req, res, next) => {
        const url = req.url || "/";
        const readJsonBody = () =>
          new Promise<Record<string, unknown>>((resolve) => {
            let raw = "";
            req.on("data", (chunk) => {
              raw += chunk;
            });
            req.on("end", () => {
              try {
                resolve(raw ? JSON.parse(raw) : {});
              } catch {
                resolve({});
              }
            });
          });

        const sendJson = (status: number, body: Record<string, unknown>) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };

        if (url.startsWith("/login") && req.method === "POST") {
          readJsonBody().then((body) => {
            const clientIp = req.socket?.remoteAddress || "dev";
            const result = handleAdminLogin(
              String(body.password || ""),
              typeof body.ownerEmail === "string" ? body.ownerEmail : undefined,
              clientIp
            );
            sendJson(result.status, result.body);
          });
          return;
        }

        if (url.startsWith("/data") && req.method === "GET") {
          const authHeader = (req.headers["authorization"] as string) || "";
          const result = handleGetAdminData(authHeader);
          sendJson(result.status, result.body);
          return;
        }

        if (url.startsWith("/password") && req.method === "POST") {
          readJsonBody().then((body) => {
            const authHeader = (req.headers["authorization"] as string) || "";
            const result = handleUpdatePasscode(authHeader, String(body.nextPassword || ""));
            sendJson(result.status, result.body);
          });
          return;
        }

        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    watch: {
      usePolling: true,
      interval: 1000,
      awaitWriteFinish: {
        stabilityThreshold: 500,
        pollInterval: 100,
      },
    },
  },
  plugins: [walloraAssetSanitizerPlugin(), walloraAdminApiPlugin(), react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  assetsInclude: ["**/*.jfif", "**/*.jfif.jpeg", "**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.webp"],
  build: {
    outDir: "dist"
  }
}));
