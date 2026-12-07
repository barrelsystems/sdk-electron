import { createPublicKey } from "node:crypto";
import { join } from "node:path";
import { Effect, FileSystem, Schema, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { PackageCheckError } from "./errors.js";

const Manifest = Schema.Struct({
  name: Schema.String,
  version: Schema.String,
  exports: Schema.Struct({
    ".": Schema.Struct({ types: Schema.String, default: Schema.String }),
  }),
});
const Packed = Schema.Struct({ files: Schema.Array(Schema.Struct({ path: Schema.String })) });
const requiredFiles = ["package.json", "README.md", "LICENSE", "dist/index.js", "dist/index.d.ts"];

export function validatePackageFiles(files: ReadonlyArray<string>) {
  const unexpected = files.filter(
    (file) => !file.startsWith("dist/") && !["package.json", "README.md", "LICENSE"].includes(file),
  );
  const missing = requiredFiles.filter((file) => !files.includes(file));

  return missing.length || unexpected.length
    ? Effect.fail(
        new PackageCheckError({
          message: `Invalid package files: missing=${missing.join(",")}, unexpected=${unexpected.join(",")}`,
        }),
      )
    : Effect.void;
}

export const checkPackage = Effect.fn("checkPackage")(function* (options: {
  readonly pnpm: string;
  readonly tag?: string;
}) {
  const fs = yield* FileSystem.FileSystem;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const manifest = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Manifest))(
    yield* fs.readFileString("package.json"),
  );

  if (
    manifest.name !== "@barrel-kit/electron" ||
    (options.tag && options.tag !== `v${manifest.version}`)
  ) {
    return yield* new PackageCheckError({
      message: "Package name or tag does not match the release",
    });
  }

  if (
    manifest.exports["."].types !== "./dist/index.d.ts" ||
    manifest.exports["."].default !== "./dist/index.js"
  ) {
    return yield* new PackageCheckError({
      message: "Package exports do not match the ESM/declarations contract",
    });
  }

  const workspace = yield* fs.makeTempDirectoryScoped({ prefix: "barrel-package-" });
  const command = yield* spawner.spawn(
    ChildProcess.make(process.execPath, [
      options.pnpm,
      "--config.ignore-scripts=true",
      "pack",
      "--json",
      "--pack-destination",
      workspace,
    ]),
  );
  const [stdout, stderr, exitCode] = yield* Effect.all(
    [
      Stream.runCollect(Stream.decodeText(command.stdout)).pipe(
        Effect.map((chunks) => chunks.join("")),
      ),
      Stream.runCollect(Stream.decodeText(command.stderr)).pipe(
        Effect.map((chunks) => chunks.join("")),
      ),
      command.exitCode,
    ],
    { concurrency: "unbounded" },
  );

  if (exitCode !== ChildProcessSpawner.ExitCode(0)) {
    return yield* new PackageCheckError({ message: "pnpm pack failed", cause: stderr });
  }

  const packed = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Packed))(stdout);
  yield* validatePackageFiles(packed.files.map((file) => file.path));
  const source = yield* fs.readFileString(join("src", "updates", "keys.ts"));
  const begin = source.indexOf("-----BEGIN PUBLIC KEY-----");
  const end = source.indexOf("-----END PUBLIC KEY-----", begin);

  if (begin < 0 || end <= begin || !source.includes('"https://ingest.barrel.codes"')) {
    return yield* new PackageCheckError({
      message: "Production verification key or endpoint is missing",
    });
  }

  const key = yield* Effect.try({
    try: () => createPublicKey(source.slice(begin, end + "-----END PUBLIC KEY-----".length)),
    catch: (cause) => new PackageCheckError({ message: "Invalid public key", cause }),
  });

  if (key.asymmetricKeyType !== "ed25519") {
    return yield* new PackageCheckError({ message: "Verification key must use Ed25519" });
  }

  yield* Effect.log(
    `Validated ${manifest.name}@${manifest.version}: ${packed.files.length} package files`,
  );
});
