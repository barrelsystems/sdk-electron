import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect } from "effect";
import { checkPackage } from "./packageCheck.js";
import { PackageCheckError } from "./errors.js";

const pnpm = process.env["npm_execpath"];
const tag = process.env["GITHUB_REF_TYPE"] === "tag" ? process.env["GITHUB_REF_NAME"] : undefined;
const program = pnpm
  ? checkPackage({ pnpm, ...(tag ? { tag } : {}) })
  : Effect.fail(new PackageCheckError({ message: "Run this check with pnpm check:package" }));

NodeRuntime.runMain(program.pipe(Effect.scoped, Effect.provide(NodeServices.layer)));
