# Releasing

## Preparation

Release workflows use the repository toolchain plus Bash, GitHub CLI, jq, tar and OpenSSL.
Run `shellcheck scripts/*.sh` and `bash scripts/test-release.sh` before publication.

1. Update the package version, SDK reporting version where applicable, and changelog in a reviewed PR.
2. Keep product/package names unchanged for prereleases; use versions such as `0.1.0-beta.1`.
3. Run the repository CI and package checks. Record actual native-install coverage without treating an untested platform as verified.
4. Merge the reviewed changes. Select that exact commit for an immutable `v<version>` tag.
5. Obtain explicit publication approval before pushing the tag. The tag starts the release workflow.

## Repository setup

Configure a `release` GitHub environment with the intended reviewers and permitted
version tags before the first release. A workflow environment name alone does not
require approval. Ensure the selected reviewer policy works for the maintainers.
Enable immutable GitHub Releases before publishing. Publishing actions have
separate permissions from ordinary PR checks.

## Recovery

Rerun failed jobs from the original run so the built artifacts remain unchanged.
Registry and GitHub checks compare existing payload integrity before treating a
retry as successful. Authentication/network failures stop the workflow; they do
not mean a version is available. Draft releases may receive missing assets, but
published payloads are never replaced. A wrong published payload needs a new
version. Never delete and recreate a version tag to reuse a version number.

Validate the actual public installation commands after publication. Registry
publication and GitHub Releases are separate operations; a successful destination
must not be overwritten because a later destination failed.

## npm

The package is `@barrel-kit/electron`, ESM with TypeScript declarations.
Run `pnpm build`, `pnpm check:package` and `pnpm check:examples` before release.
`npm pack --ignore-scripts` creates the approved payload; the workflow publishes
that exact tarball with provenance and checks its registry integrity.

Configure npm trusted publishing for `barrelsystems/sdk-electron`, workflow
`release.yml`, environment `release`. Use Node 24/current npm on the hosted runner.
The npm organization owner must complete first-package bootstrap before OIDC can
publish; do not add a permanent npm token as a shortcut.
Prereleases use the `beta` dist-tag; stable releases use `latest`.

The public Ed25519 verification key is embedded in `src/updates/keys.ts`.
Before the first publication, verify it against the production signing identity;
a valid public-key encoding alone does not prove that identity.

Set repository variable `EXPECTED_ELIGIBILITY_KEY_SHA256` to the independently
verified production public key's DER SHA-256 fingerprint. This is public identity
metadata, not a private signing key. Releases fail if it is absent or mismatched;
do not populate it by blindly copying the source key being checked.

The required CI gate includes an OSV scan of the SDK and example lockfiles.
Known vulnerabilities fail that gate; scanner outages are not treated as a clean
scan. The pinned upstream workflow produces an Actions report artifact without
uploading SARIF to the repository's code-scanning dashboard.

## Dependency exception

Each example's `osv-scanner.toml` temporarily excludes only
[GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g),
expiring on March 7, 2027. OSV applies these files to their adjacent lockfiles;
the SDK root has no exception, and other advisories remain blocking.

The remaining `glob@7.2.3` is build tooling: `temp@0.9.4` calls
`rimraf@2.6.3` without custom glob options, and
`electron-installer-common@0.10.4` calls glob with only `cwd`.
Neither inspected path supplies the advisory's required `ignore` option.
The advisory reproduces the bug on modern glob; it does not establish a
reproduction on version 7. Replacing glob with version 14 would break these
parents' callback API. This exception is a reachability assessment, not a claim
that the dependency is patched.

Reassess the exception whenever those dependencies or callers change. Remove it
when a compatible upstream replacement eliminates the flagged dependency; do
not extend it automatically or disable the dependency scan.
