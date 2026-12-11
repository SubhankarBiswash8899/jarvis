# Phase 1 - Termux environment setup

## Objective

Prepare a reliable, verified development environment for JARVIS on an ARM64 Android phone using Termux,
without root and without pretending that Termux can host the Android SDK.

Phase 1 delivers:

- An audit of the installed Termux toolchain.
- An idempotent installer for only real Termux packages.
- A read-only environment verifier with a saved report.
- A documented APK build strategy that uses GitHub Actions for Android compilation.

The React Native project is **not** created in this phase. That is Phase 2.

## Verified environment

Measured on the development device on 2026-12-12:

| Property | Value |
| --- | --- |
| Device | CPH2293 |
| Android release | 13 |
| API level | 33 |
| ABI | arm64-v8a |
| CPU | aarch64, 8 cores |
| RAM | 11.2 GiB |
| Free storage | 152.8 GiB |
| Termux prefix | `/data/data/com.termux/files/usr` |
| Process UID | 10425 (non-root) |

Verification result: **22 passed, 0 warnings, 0 failed.** See
[PHASE-01-VERIFICATION.txt](PHASE-01-VERIFICATION.txt).

## Package compatibility matrix

Every package below was checked with `pkg show` against the configured Termux repositories. No Android
SDK package exists in the Termux repository.

| Component | Termux package | In repository | Installed | Verified version |
| --- | --- | --- | --- | --- |
| Git | `git` | Yes | Yes | 2.56.1 |
| Node.js | `nodejs` / `nodejs-lts` | Yes | Yes (`nodejs-lts`) | 24.23.0 |
| npm | bundled with Node.js | Yes | Yes | 12.2.3 |
| Python | `python` | Yes | Yes | 3.14.10 |
| CMake | `cmake` | Yes | Yes | 4.5.1 |
| Ninja | `ninja` | Yes | Yes | 1.13.2 |
| Clang | `clang` | Yes | Yes | 21.1.8 |
| Make | `make` (also `build-essential`) | Yes | Yes | 4.4.1 |
| jq | `jq` | Yes | Yes | 1.8.2 |
| zip | `zip` | Yes | Yes | 3.0 |
| unzip | `unzip` | Yes | Yes | 6.0 |
| OpenSSL | `openssl` | Yes | Yes | 3.6.5 |
| curl | `curl` | Yes | Yes | 8.24.0 |
| wget | `wget` | Yes | Yes | 1.25.0 |
| ADB | `android-tools` | Yes | Yes | 1.0.41 |
| GitHub CLI | `gh` | Yes | No (optional) | 2.107.0 available |
| JDK 17 | `openjdk-17` | Yes | No (`openjdk-21` installed) | 17.0.21.1 available |
| Gradle | `gradle` | Yes | No | 9.9.4 available |
| Termux API CLI | `termux-api` | Yes | Yes | 0.60.1 |
| Android SDK | none | **No** | No | Not applicable |
| `sdkmanager` | none | **No** | No | Not applicable |
| `aapt2` / `apksigner` | none | **No** | No | Not applicable |

The installed JDK is 21. It can run Gradle, but it does not provide the Android SDK. APK compilation
uses JDK 17 in CI, matching current Android Gradle Plugin recommendations.

## Why APK builds run on GitHub Actions

The official Android command-line tools are published for glibc-based Linux. Termux runs on Android
Bionic and is not a normal Linux distribution. The SDK binaries (`sdkmanager`, `aapt2`, `apksigner`,
`d8`, native build-tools) are therefore not directly executable in Termux, and there is no official
`android-sdk` Termux package.

Consequences:

- `./gradlew assembleDebug` is not a supported local workflow in this project.
- Installing the SDK inside `proot-distro` is possible in principle but slow, fragile, and unnecessary;
  it is not part of the supported workflow.
- Termux remains fully useful for Node.js, TypeScript, Metro, tests, native host builds, and ADB.
- Phase 2 adds the debug CI workflow. Phase 13 adds release signing, release artifacts, and the final
  artifact download procedure.

## Exact setup commands

Run these inside Termux. They are safe to repeat.

### 1. Update Termux package metadata

```bash
pkg update -y
pkg upgrade -y
```

`pkg upgrade` is optional but recommended. If asked about configuration files, keep the package
maintainer's version unless you have a specific reason not to.

### 2. Install the core toolchain

```bash
pkg install -y git nodejs python cmake ninja clang make jq zip unzip openssl curl wget
```

Node.js is currently provided by `nodejs-lts` in this Termux channel. The installer script accepts
either `nodejs` or `nodejs-lts`.

### 3. Optional tools

```bash
pkg install -y gh
pkg install -y openjdk-17
```

`gh` is useful for CI and release management. `openjdk-17` is only useful if you later run JVM tooling
locally; it is not needed for the supported APK workflow.

### 4. Grant shared-storage access

```bash
termux-setup-storage
```

Accept the Android prompt. This creates `~/storage/shared` and will later be used to import GGUF files.
JARVIS will never scan storage silently; model import is an explicit user action.

### 5. Enter the project and audit packages

```bash
cd ~/jarvis
bash scripts/termux-install.sh --check
```

The check mode changes nothing. It exits non-zero if a required package is missing.

### 6. Install anything missing

```bash
bash scripts/termux-install.sh
```

The script refreshes indexes only when something is missing, installs only missing packages, and then
runs verification. It never installs the Android SDK.

### 7. Verify the environment

```bash
bash scripts/verify-env.sh
```

The report is written to `reports/environment-report.txt`. To write it somewhere else:

```bash
bash scripts/verify-env.sh --report docs/PHASE-01-VERIFICATION.txt
```

Exit code 0 means no requirement failed. Warnings are shown but do not fail the phase.

### 8. Initialize Git (first time only)

```bash
git init -b main
git config user.name "Your Name"
git config user.email "you@example.com"
git add .
git commit -m "phase-1: Termux toolchain and verification"
```

The repository is initialized but no identity is assumed by the setup scripts.

## What each tool is used for

| Tool | Role in JARVIS |
| --- | --- |
| Node.js / npm | React Native, Metro, TypeScript, Jest, ESLint |
| Python | Build scripts, model metadata tooling, node-gyp fallback |
| CMake / Ninja / Clang / Make | Host-side and Android NDK builds of llama.cpp |
| Git | Source control and CI integration |
| jq | Inspecting JSON manifests and CI artifacts |
| zip / unzip | Model packaging checks and artifact inspection |
| curl / OpenSSL | Downloading models and verifying checksums |
| ADB | Installing test APKs and reading logcat |
| Java | Optional local Gradle tooling; CI uses JDK 17 |
| gh | Optional GitHub repository and artifact management |

## Tests performed

```bash
bash -n scripts/termux-install.sh
bash -n scripts/verify-env.sh
bash scripts/termux-install.sh --check
bash scripts/verify-env.sh
```

Results:

- Both scripts parse without syntax errors.
- Package audit detects `nodejs-lts` as satisfying the Node.js requirement.
- All 22 environment checks pass; 0 failures.
- Android SDK absence is reported as information, not a false failure.
- The verifier is read-only and records its own report path.

## Known constraints and troubleshooting

### `pkg update` fails or mirrors are slow

Termux mirror availability varies. Run `termux-change-repo`, choose a mirror, then retry. Do not install
packages from random repositories.

### `command not found` after installing Node.js

Open a new Termux session or run `hash -r`. Verify with `node -v` and `npm -v`.

### npm reports an unsupported Node engine

React Native 0.89 requires Node.js 22.13 or newer. The verified environment uses Node 24.23.0. If a
specific package pins an older engine, fix the package in the phase that introduces it; do not downgrade
the global runtime blindly.

### Python 3.14 native module failures

Some npm packages compile native code. If `node-gyp` fails, first prefer packages with prebuilt Android
or Linux ARM64 binaries. Python build tooling is present, but a full native rebuild may still require
additional headers; solve this per module in the phase that introduces it.

### `sdkmanager` or `aapt2` does not run

Expected. Use the GitHub Actions build. Do not attempt to run glibc Android SDK binaries directly in
Termux, and do not disable Android security features to work around it.

### No device visible in `adb devices`

Enable Developer Options and USB debugging, then authorize the computer. On Android 11+, wireless
debugging is available under Developer Options. Run `adb devices` again after authorization.

## Phase gate checklist

- [x] Termux package indexes updated.
- [x] Core toolchain installed from official packages only.
- [x] Node.js version satisfies React Native requirements.
- [x] CMake, Ninja, Clang, and Make available for llama.cpp.
- [x] Shared storage configured for later GGUF import.
- [x] Package audit script passes.
- [x] Environment verifier passes with zero failures.
- [x] APK build path documented and does not rely on unsupported local SDK execution.
- [x] No root access required.

## Next phase

Phase 2 will:

1. Create the React Native TypeScript project in this repository.
2. Add the native Android shell with the JARVIS application ID and arm64 ABI filters.
3. Add the GitHub Actions debug-build workflow so compilation is verified immediately.
4. Launch the empty shell on the device and confirm logs and build artifacts.

No UI, model, voice, or accessibility work will be started before that gate passes.
