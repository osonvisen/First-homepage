/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { postsPlugin } from "./scripts/postsPlugin.ts";

// The site is served from the root of orjans.no, so all paths are absolute ("/").
export default defineConfig({
  plugins: [react(), postsPlugin(fileURLToPath(new URL("./src/content/posts", import.meta.url)), fileURLToPath(new URL("./public", import.meta.url)))],
  base: "/",
  // Same as sql-games: node by default, jsdom only for component tests that need it.
  test: { environment: "node" },
});
