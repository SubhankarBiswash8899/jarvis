# JARVIS development phases

Each phase has an entry gate and an exit gate. A phase is marked complete only after its verification
commands pass on the development device and, where relevant, in CI.

| Phase | Objective | Status | Exit gate |
| --- | --- | --- | --- |
| 1 | Termux environment setup | Complete | `bash scripts/verify-env.sh` reports zero failures |
| 2 | React Native project creation | Complete | Debug APK builds in CI and the shell launches on device |
| 3 | JARVIS UI implementation | Complete | Home, Chat, Models, Settings, About, and Privacy render in light and dark themes |
| 4 | llama.cpp native engine | Implemented; CI/device gate pending | Native library builds for arm64 and links into the app |
| 5 | Local GGUF model loading | Not started | A quantized model loads from device storage and reports memory use |
| 6 | Local chat and memory | Not started | Streaming chat works offline with persistent conversation history |
| 7 | Voice assistant | Not started | STT, TTS, VAD, and continuous conversation work with permission handling |
| 8 | Wake-word detection | Not started | "Hey JARVIS" activates only while the foreground service is active |
| 9 | Background service | Not started | Persistent notification and service lifecycle behave correctly under Android 13+ restrictions |
| 10 | Floating assistant | Not started | Overlay orb moves, animates, and never captures input silently |
| 11 | Android screen interaction | Not started | Accessibility actions are allowlisted, confirmed when sensitive, and audited |
| 12 | Privacy, settings, and security | Not started | Data export/deletion and all permission flows are implemented and documented |
| 13 | APK generation and testing | Not started | Signed release APK builds in CI and installs on device |

## Phase 2 verification detail

Passed locally:

- npm dependency installation
- TypeScript
- ESLint
- Jest launch test
- Metro production bundle
- React Native autolinking configuration
- Gradle wrapper 9.4.1
- GitHub Actions workflow linting with `actionlint`
- Android SDK package ID verification against Google's repository

CI and device gate passed:

- GitHub Actions run `48882680169`: JavaScript checks and the arm64 Android job both succeeded.
- Both the debug APK and a standalone release APK (debug-signed test build) were produced.
- The standalone APK (`jarvis-0.1.0-phase2-standalone.apk`, 18,535,248 bytes) installed on the
  CPH2293 device. The installed package hash matches the released file exactly:
  `c3898fd1dcf9fe3c67bd594f271ea5c802eac6a61e52d347f039d837332baf1f`.
- The branded JARVIS launch shell opens and renders.

Release: https://github.com/SubhankarBiswash8899/jarvis/releases/tag/v0.1.0-phase2

See [PHASE-02-PROJECT-SETUP.md](PHASE-02-PROJECT-SETUP.md) for the project setup and
[PHASE-02-VERIFICATION.txt](PHASE-02-VERIFICATION.txt) for the raw local command evidence.

## Phase 3 verification detail

Passed locally:

- TypeScript, ESLint, and Prettier
- Jest, 1 suite and 6 tests: home shell, tab navigation, chat transcript, model selection, theme
  switch, About/Privacy navigation
- Metro production bundle
- Renderer coverage for Home, Chat, Models, Settings, About, and Privacy

Device gate passed:

- CI run `48932104990` succeeded for both jobs.
- Standalone release APK `jarvis-0.2.0-phase3-standalone.apk` (18,562,836 bytes)
  installed on the CPH2293. Installed hash matches:
  `19b0bd3475fabdde72b40313387b6bd501e05a709d8a6f351a840592dea8dd00`.
- Tabs, screens, and theming render on device.

Release: https://github.com/SubhankarBiswash8899/jarvis/releases/tag/v0.2.0-phase3

See [PHASE-03-UI.md](PHASE-03-UI.md) and [PHASE-03-VERIFICATION.txt](PHASE-03-VERIFICATION.txt).

## Phase 4 verification detail

Passed locally (0.3.1 diagnostic build):

- TypeScript, ESLint, and Prettier
- Jest, 1 suite and 7 tests, with the engine absent and reported as `Not checked`
- Metro production bundle

Pending CI and device:

- NDK build of `libjarvisllama.so` for arm64 (already proven in CI run `48933716092`)
- APK install and the llama.cpp version appearing after an explicit engine check

The 0.3.0 build installed but exited during launch. 0.3.1 removes every native
call from the startup path, defers the engine check to a button, and mirrors a
crash-safe diagnostic trail to `Download/jarvis-diag.txt`. See
[PHASE-04-ENGINE.md](PHASE-04-ENGINE.md) and
[PHASE-04-VERIFICATION.txt](PHASE-04-VERIFICATION.txt).

## Rules applied to every phase

1. Real implementations only; no static mock screens passed off as features.
2. Local inference is the default; no paid API dependency.
3. No root access and no assumption of privileged capabilities.
4. Every Android permission has a stated reason and a user-visible control.
5. Commands and package names are verified against the actual Termux and Android repositories.
6. A phase is not complete until its tests run and pass.
7. Known limitations are documented instead of hidden.
