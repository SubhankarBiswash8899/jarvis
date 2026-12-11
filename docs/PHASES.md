# JARVIS development phases

Each phase has an entry gate and an exit gate. A phase is marked complete only after its verification
commands pass on the development device and, where relevant, in CI.

| Phase | Objective | Status | Exit gate |
| --- | --- | --- | --- |
| 1 | Termux environment setup | Complete | `bash scripts/verify-env.sh` reports zero failures |
| 2 | React Native project creation | Implemented; CI/device gate pending | Debug APK builds in CI and the shell launches on device |
| 3 | JARVIS UI implementation | Not started | All five screens render in light and dark themes |
| 4 | llama.cpp integration | Not started | Native library builds for arm64 and links into the app |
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

Pending because the workspace has no Android SDK and no GitHub remote:

- Gradle `:app:assembleDebug`
- CI artifact production
- Installation and launch on the Android device

See [PHASE-02-PROJECT-SETUP.md](PHASE-02-PROJECT-SETUP.md) for the exact completion steps and
[PHASE-02-VERIFICATION.txt](PHASE-02-VERIFICATION.txt) for the raw local command evidence.

## Rules applied to every phase

1. Real implementations only; no static mock screens passed off as features.
2. Local inference is the default; no paid API dependency.
3. No root access and no assumption of privileged capabilities.
4. Every Android permission has a stated reason and a user-visible control.
5. Commands and package names are verified against the actual Termux and Android repositories.
6. A phase is not complete until its tests run and pass.
7. Known limitations are documented instead of hidden.
