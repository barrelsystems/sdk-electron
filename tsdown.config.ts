import { readFileSync } from "node:fs";
import { defineConfig } from "tsdown";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
  version: string;
};

const shared = {
  format: ["esm"] as const,
  dts: true,
  fixedExtension: false,
  platform: "node" as const,
  define: { __SDK_VERSION__: JSON.stringify(pkg.version) },
};

export default defineConfig({
  ...shared,
  entry: ["src/index.ts"],
  outputOptions: { chunkFileNames: "chunks/[name]-[hash].js" },
});
