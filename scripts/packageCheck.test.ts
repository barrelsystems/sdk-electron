import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { validatePackageFiles } from "./packageCheck.js";

const files = ["package.json", "README.md", "LICENSE", "dist/index.js", "dist/index.d.ts"];

describe("published package boundary", () => {
  it("accepts the documented ESM package", async () => {
    await Effect.runPromise(validatePackageFiles([...files, "dist/chunks/runtime.js"]));
  });

  it("rejects contributor files", async () => {
    await expect(
      Effect.runPromise(validatePackageFiles([...files, "scripts/release.ts"])),
    ).rejects.toThrow("unexpected=scripts/release.ts");
  });

  it("rejects missing declarations", async () => {
    await expect(
      Effect.runPromise(validatePackageFiles(files.filter((file) => file !== "dist/index.d.ts"))),
    ).rejects.toThrow("missing=dist/index.d.ts");
  });
});
