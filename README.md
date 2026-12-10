# Barrel for Electron

[![CI](https://github.com/barrelsystems/sdk-electron/actions/workflows/ci.yml/badge.svg)](https://github.com/barrelsystems/sdk-electron/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

See which versions your installations run and what happens during updates.
Barrel connects to electron-updater or Electron's built-in updater. Your feeds,
artifacts and signing keys stay with you.

[Integration guide](https://barrel.codes/docs/sdk/electron/) · [Documentation](https://barrel.codes/docs/)

## Install

Requires Electron 30 or later. Install the published beta:

```sh
npm install @barrel-kit/electron@0.1.0-beta.1
```

The example below follows current source; the published beta predates the
observation-only integration. The integration guide identifies the source
installation to use after these changes merge, before the next SDK release.

## Connect your app

Initialize in the main process before creating windows. Get a Project Token
from SDK setup in the [console](https://console.barrel.codes).

```ts
import { init } from "@barrel-kit/electron";

init({ projectToken: "your-project-token" });
```

Launch your app, then open **Fleet** to confirm its version and last seen.
The SDK schedules native update checks and downloads automatically by default;
use its update utility instead of running a second update loop.
Reporting failures do not block native updates.

Use electron-updater for separate download controls and progress. Electron's
built-in updater checks and downloads together, on macOS and Windows only.
Native Windows and Linux compatibility verification remains in progress.

## Next steps

- [Configure your feed, check interval and update UI](https://barrel.codes/docs/sdk/electron/)
- [Register a release after your pipeline uploads it](https://barrel.codes/docs/release-intelligence/first-release/)
- [Investigate installations and update history](https://barrel.codes/docs/release-intelligence/fleet/)
- [Builder and Forge examples](examples/README.md)
- [Troubleshooting](https://barrel.codes/docs/release-intelligence/troubleshooting/)

## Contribute and get help

[Report a problem](https://github.com/barrelsystems/sdk-electron/issues) ·
[Contributing](CONTRIBUTING.md) · [Apache-2.0](LICENSE)
