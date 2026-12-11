# JARVIS

JARVIS is an offline-first personal AI assistant for Android. The target design uses a locally installed
GGUF model through llama.cpp, on-device speech recognition and synthesis, permission-based Android
automation, and an optional floating assistant orb.

**Current status: Phase 2 shell implemented and locally verified. The Android APK compile and
on-device launch are pending a GitHub push because this workspace has no remote repository or Android
SDK.**

The repository now contains a real React Native 0.89 TypeScript Android application, not a static mock.
The AI engine, voice stack, background services, accessibility actions, and floating assistant are
implemented in later phases and are not present yet.

## Local verification

Run on the development device:

| Check | Result |
| --- | --- |
| TypeScript (`tsc --noEmit`) | Pass |
| ESLint | Pass |
| Jest launch test | Pass |
| Metro production bundle | Pass (1.7 MB) |
| React Native autolinking config | Pass |
| Gradle wrapper | 9.4.1 verified |
| GitHub Actions workflow lint | Pass (`actionlint`) |
| Environment verification | 22 passed, 0 failed |

Not yet run: Gradle `assembleDebug` and device launch. Termux has no Android SDK, and the workflow
requires the repository to be pushed to GitHub first. Phase 2 is therefore **not marked complete** until
the CI artifact is built and installed.

## Verified development environment

| Item | Verified value |
| --- | --- |
| Device | CPH2293 |
| Android | 13 (API 33) |
| CPU | aarch64, 8 cores |
| RAM | 11.2 GiB total |
| Free storage | 152.8 GiB |
| Termux prefix | `/data/data/com.termux/files/usr` |
| Node.js | 24.23.0 (from `nodejs-lts`) |
| npm | 12.2.3 |
| Python | 3.14.10 |
| CMake | 4.5.1 |
| Ninja | 1.13.2 |
| Clang | 21.1.8 |
| OpenJDK | 21.0.13.1 |
| Git | 2.56.1 |
| ADB | 1.0.41 |

Environment report: [docs/PHASE-01-VERIFICATION.txt](docs/PHASE-01-VERIFICATION.txt).

## Application details

| Property | Value |
| --- | --- |
| Display name | JARVIS |
| Application ID | `com.jarvis.assistant` |
| Version | 0.1.0 (versionCode 1) |
| React Native | 0.89.0 |
| Architecture | New Architecture, Hermes |
| ABI | `arm64-v8a` only |
| minSdk | 26 (Android 8.0) |
| compileSdk / targetSdk | 37 |
| UI | Brand-themed launch shell, light and dark |

The Phase 2 shell displays real runtime information and the honest connection state of each subsystem.
It contains no simulated chat, fake voice button, or placeholder device-control toggle. Phase 3 replaces
it with the complete JARVIS interface.

## Commands

```bash
npm ci
npm run typecheck
npm run lint
npm test -- --runInBand
npm run bundle:android
npm start
```

Useful Make targets:

```bash
make doctor
make typecheck
make lint
make test
make bundle
make start
```

Local `./gradlew assembleDebug` is not supported in Termux because the Android SDK is unavailable.
Use the CI workflow instead.

## Build strategy

- **Termux:** JavaScript/TypeScript development, Metro, tests, native host experiments, ADB.
- **GitHub Actions:** Android SDK, NDK, Gradle compile, debug APK artifact.
- **Phase 13:** release signing, release APK, final distribution procedure.

The workflow is [.github/workflows/android-ci.yml](.github/workflows/android-ci.yml). It installs
`platforms;android-37.0`, build-tools 37.0.0, NDK 28.2.13676358, and CMake 3.22.1, then builds a
debug APK for arm64 with JDK 17.

## Phase status

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Termux environment setup | Complete |
| 2 | React Native project creation and Android shell | Implemented; CI/device gate pending |
| 3 | JARVIS UI implementation | Not started |
| 4 | llama.cpp integration | Not started |
| 5 | Local GGUF model loading | Not started |
| 6 | Local chat and memory | Not started |
| 7 | Voice assistant | Not started |
| 8 | Wake-word detection | Not started |
| 9 | Background foreground-service integration | Not started |
| 10 | Floating assistant | Not started |
| 11 | Permission-based Android screen interaction | Not started |
| 12 | Privacy, settings, and security hardening | Not started |
| 13 | APK generation, signing, and testing | Not started |

Detailed phase notes: [docs/PHASES.md](docs/PHASES.md).

## Repository layout

```text
JARVIS/
  .github/workflows/       CI Android build
  android/                 Native Android shell
  src/
    screens/               Phase 2 launch shell
    theme/                 Brand palette and themes
  __tests__/               Jest tests
  docs/                    Phase documentation
  scripts/                 Termux setup and verification
  assets/                  Added in Phase 3
  models/                  Runtime metadata only; GGUF files are never committed
  package.json
  README.md
```

The full AI, voice, action, database, and permission folders arrive in the phases that implement them.
Empty directories are not created ahead of time.

## Documentation

- [Phase 1 environment setup](docs/PHASE-01-ENVIRONMENT.md)
- [Phase 1 verification report](docs/PHASE-01-VERIFICATION.txt)
- [Phase 2 project setup](docs/PHASE-02-PROJECT-SETUP.md)
- [Phase 2 verification report](docs/PHASE-02-VERIFICATION.txt)
- [Phase roadmap](docs/PHASES.md)

## Safety and privacy commitments

- Inference will be local by default. No paid API and no hidden cloud fallback.
- The assistant will never execute arbitrary shell commands.
- Sensitive actions require explicit confirmation: payments, sending messages, deleting data, and
  similar consequential operations.
- Passwords, banking credentials, and authentication fields are never captured or stored.
- Accessibility, notification access, overlay, and microphone use are permission-gated, visible in the
  UI, and documented before they are enabled.
- The assistant does not claim capabilities that Android denies to third-party applications.

## License

License selection is pending. Do not redistribute the application until a license file is added.
