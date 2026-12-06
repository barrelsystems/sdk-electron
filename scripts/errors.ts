import { Data } from "effect";

export class PackageCheckError extends Data.TaggedError("PackageCheckError")<{
  readonly message: string;
  readonly cause?: unknown;
}> {}
