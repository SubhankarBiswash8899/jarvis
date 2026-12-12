# Phase 4 - llama.cpp native engine

## Objective

Compile llama.cpp for Android arm64, link it into the JARVIS APK as a native
library, and expose it to JavaScript through a New Architecture TurboModule. The
phase gate is structural: the engine must build in CI, be present in the APK,
and report its version inside the running app.

Model loading and inference are Phase 5 and Phase 6. This phase does not answer
messages.

## Status

**Implemented. Awaiting the CI build and the on-device gate.**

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

- Home: `Local inference` shows `llama.cpp <version>` when linked, otherwise
  `Not linked`.
- Models: the `llama.cpp` status row shows the same truthful value.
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
