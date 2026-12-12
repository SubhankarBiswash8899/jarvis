# Phase 4 - llama.cpp native engine

## Objective

Compile llama.cpp for Android arm64, link it into the JARVIS APK as a native
library, and expose it to JavaScript through a New Architecture TurboModule. The
phase gate is structural: the engine must build in CI, be present in the APK,
and report its version inside the running app.

Model loading and inference are Phase 5 and Phase 6. This phase does not answer
messages.

## Status

**0.3.0 linked the engine but exited during launch. 0.3.1 is the crash-safe
diagnostic build; the device gate is open.**

## Launch crash incident (0.3.0)

The 0.3.0 standalone APK installed (hash matched) but the process exited
immediately when opened. Evidence gathering was limited: Android 13 blocks
`logcat`, `dumpsys`, and `run-as` for Termux on this device.

Verified independently on the device:

- The native libraries from the APK load in Termux via `ctypes`; `llama_version()`
  returns `1.1.1-dev`. The engine and its dependencies are not corrupt.
- The installed APK hash equals the released artifact.

Most likely cause: native work on the startup path. 0.3.1 removes every native
touch from launch:

| 0.3.0 | 0.3.1 |
| --- | --- |
| `TurboModuleRegistry.get` ran while the JS bundle was evaluated | lookup is lazy and wrapped in `try/catch` inside `getNativeLlama()` |
| synchronous JNI method | asynchronous `Promise` method |
| engine called automatically from `useEffect` on Home/Models | explicit **Check engine** button |
| no crash evidence on device | every step mirrored to `Download/jarvis-diag.txt` |
| no JS error surface | global JS handler, render error boundary, native uncaught handler |

The diagnostic trail is written with MediaStore, so it needs no storage
permission and survives a native crash. Settings → **DIAGNOSTICS** shows the same
log and can re-export it.

## How the engine is built

| Item | Decision |
| --- | --- |
| Source | `ggml-org/llama.cpp`, pinned to tag `v1.1.1` |
| Fetch method | CMake `FetchContent` at configure time (shallow clone) |
| Toolchain | Android NDK `28.2.13676358`, CMake `3.22.1` |
| ABI | `arm64-v8a` only |
| Output | `libjarvisllama.so` inside the APK |
| Page size | Linker flag `-Wl,-z,max-page-size=16384` for Android 15+ devices |

llama.cpp options disabled for the mobile build: tests, tools, examples, server,
the unified app, common utilities, curl, OpenMP, `-march=native`, and llamafile.
These keep the native build small and avoid host-only dependencies.

Source is fetched rather than committed so the repository stays reviewable and
the dependency remains pinned by tag. The build requires network access at CMake
configure time, which GitHub Actions provides.

## JavaScript and Java surface

```text
src/native/NativeLlama.ts        TurboModule spec: getEngineVersion(): string
src/native/engine.ts             Safe wrapper and display text
android/.../LlamaBridge.java     System.loadLibrary("jarvisllama") + JNI declaration
android/.../llama_jni.cpp        JNI implementation calling llama_version()
android/.../NativeLlamaModule.java  TurboModule implementation
android/.../LlamaPackage.java    BaseReactPackage registration
MainApplication.kt               add(LlamaPackage())
android/app/src/main/cpp/CMakeLists.txt  llama.cpp + JNI library
```

The JavaScript wrapper returns `{ linked: false }` when the module is absent or
throws, so Jest and unsupported environments never crash. A linked engine alone
does not mean inference is available: no model is loaded yet.

## UI behaviour

- Home: `Local inference` shows `llama.cpp <version>` after a successful check,
  `Not checked` before it, and `Not linked` with a reason when the bridge fails.
- Home and Models expose a **Check engine** action. The check is manual in this
  diagnostic build so a native failure cannot block app launch.
- Models: the `llama.cpp` status row shows the same truthful value.
- Settings → **DIAGNOSTICS** shows the engine result, the startup log, and an
  export action.
- Chat: still shows the honest notice that a model is not connected. No reply is
  fabricated.

## Verification plan

1. `npm run typecheck`, `npm run lint`, Prettier, Jest, and the Metro bundle pass
   locally (Termux).
2. CI installs the NDK/CMake packages and builds the arm64 debug and standalone
   release APKs with the native library.
3. The release APK contains `lib/arm64-v8a/libjarvisllama.so`.
4. The APK installs on the CPH2293, launches, and Home/Models display the
   llama.cpp version.
5. Package hash of the installed APK matches the released artifact.

Raw evidence is recorded in [PHASE-04-VERIFICATION.txt](PHASE-04-VERIFICATION.txt).

## Known limits

- No model file is bundled or downloaded; that is Phase 5.
- No inference, tokenizer, or chat completion is exposed yet.
- Native build time in CI increases because llama.cpp is compiled from source.
- Production signing remains Phase 13; test builds use the debug key.
