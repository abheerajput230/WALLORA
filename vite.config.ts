import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "fs";
import path from "path";
import { componentTagger } from "lovable-tagger";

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
  plugins: [walloraAssetSanitizerPlugin(), react(), mode === "development" && componentTagger()].filter(Boolean),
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
