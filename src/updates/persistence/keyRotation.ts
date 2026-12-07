import { verify } from "node:crypto";
import { readFile } from "node:fs/promises";

import { ed25519PublicKey } from "../protocol/updateEligibilityVerification.js";
import type { CheckInResponse } from "../protocol/wireTypes.js";
import { createPersistenceWriter } from "./persistenceWriter.js";

let cachedTrustedKeyPem: string | undefined;
let filePath: string | undefined;

const store = createPersistenceWriter(
  () => filePath,
  () => ({ publicKeyPem: cachedTrustedKeyPem }),
);

/** Resolves the key this SDK currently trusts: a previously-adopted rotation cached on disk, or the
 * build-time default otherwise. Call once at startup, before the first check-in's UpdateEligibility
 * is verified. */
export async function getOrCreateTrustedKey(path: string, builtInKeyPem: string): Promise<string> {
  filePath = path;

  try {
    const raw = await readFile(path, "utf8");
    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "publicKeyPem" in parsed &&
      typeof parsed.publicKeyPem === "string" &&
      ed25519PublicKey(parsed.publicKeyPem) !== undefined
    ) {
      cachedTrustedKeyPem = parsed.publicKeyPem;

      return cachedTrustedKeyPem;
    }
  } catch {
    // No prior rotation on disk, or it's unreadable -- fall through to the build-time default.
  }

  cachedTrustedKeyPem = builtInKeyPem;

  return cachedTrustedKeyPem;
}

/** The key currently in effect. `undefined` only if called before `getOrCreateTrustedKey`. */
export function getTrustedKey(): string | undefined {
  return cachedTrustedKeyPem;
}

/** Verifies a rotation announcement against the key this SDK ALREADY trusts, never the new key -- a key can
 * only vouch for its own successor. */
export function applyKeyRotationIfPresent(response: CheckInResponse): void {
  const { nextPublicKeyPem, nextPublicKeySignature } = response;

  if (nextPublicKeyPem === undefined || nextPublicKeySignature === undefined) return;

  const currentKeyPem = cachedTrustedKeyPem;

  if (currentKeyPem === undefined) return;

  try {
    const currentPublicKey = ed25519PublicKey(currentKeyPem);

    if (currentPublicKey === undefined || ed25519PublicKey(nextPublicKeyPem) === undefined) return;

    const signatureIsValid = verify(
      null,
      Buffer.from(nextPublicKeyPem, "utf8"),
      currentPublicKey,
      Buffer.from(nextPublicKeySignature, "base64"),
    );

    if (!signatureIsValid) return;

    cachedTrustedKeyPem = nextPublicKeyPem;
    void store.persist();
  } catch {
    // Fails open: malformed key material or a bad signature leaves the current key in effect.
  }
}
