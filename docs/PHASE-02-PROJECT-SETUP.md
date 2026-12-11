# Phase 2 - React Native project and Android shell

## Objective

Create the real React Native TypeScript application, configure the native Android container, add a
reproducible CI build, and verify everything that can be verified inside Termux without the Android SDK.

## Status

**Implementation complete. Phase gate not yet signed off.**

Local JavaScript, TypeScript, Metro, native autolinking, Gradle wrapper, and CI workflow validation all
pass. The Android compile and on-device launch are pending because:

1. This workspace has no Android SDK.
2. The repository has no GitHub remote, so the CI workflow has not run yet.

Phase 2 is not marked complete until the debug APK is produced by CI and installed on the device.

## Stack decisions

| Decision | Value | Reason |
| --- | --- | --- |
| React Native | 0.89.0 | Current stable release; Node 24 compatible |
| Template | `@react-native-community/cli` 21.1.2 | Required by React Native 0.89 |
| Language | TypeScript | Type safety for native bridges and services |
| Architecture | New Architecture only | Mandatory in React Native 0.89 |
| JavaScript engine | Hermes | Required for modern React Native builds |
| JDK | 17 | React Native 0.89 and AGP 9.2 requirement |
| Gradle | 9.4.1 | Minimum for AGP 9.2.1 |
| Compile / target SDK | 37 | React Native 0.89 template |
| Minimum SDK | 26 | Deliberate JARVIS baseline for services and permissions |
| NDK | 28.2.13676358 | React Native 0.89 default |
| ABI | `arm64-v8a` | Target device and generated native code |
| Application ID | `com.jarvis.assistant` | Stable package identity |

### API 37 package naming

Android 17 publishes API 37 as `platforms;android-37.0`, not `platforms;android-37`. CI installs
`platforms;android-37.0` and creates a compatibility symlink for tooling that resolves the legacy
`android-37` hash. Both paths are verified by the workflow before the build.

## Scaffold command

For reproducibility, the project was generated with:

```bash
npx @react-native-community/cli@21.1.2 init Jarvis \
  --version 0.89.0 \
  --directory /data/data/com.termux/files/usr/tmp/jarvis-scaffold \
  --title JARVIS \
  --package-name com.jarvis.assistant \
  --skip-install \
  --skip-git-init \
  --install-pods false
```

The scaffold was merged into the existing Phase 1 repository. The iOS project, CocoaPods files, and
sample React Native welcome screen were removed because JARVIS is Android-only and the sample UI is not
part of the product.

## Files added or changed

| Path | Purpose |
| --- | --- |
| `App.tsx` | Themed application root with safe-area provider and status bar |
| `src/theme/colors.ts` | Approved brand palette and light/dark theme tokens |
| `src/screens/BootstrapScreen.tsx` | Honest Phase 2 launch shell; replaced in Phase 3 |
| `__tests__/App.test.tsx` | Launch-shell render test with safe-area mock |
| `package.json` | App name, scripts, React Native 0.89 dependencies |
| `package-lock.json` | Reproducible npm install used by `npm ci` |
| `app.json` | Application registration as `Jarvis` |
| `babel.config.js`, `metro.config.js`, `jest.config.js` | React Native tooling configuration |
| `tsconfig.json`, `.eslintrc.js`, `.prettierrc.js` | TypeScript and code quality configuration |
| `index.js` | React Native entry point |
| `android/` | Generated Android project, customised for JARVIS |
| `android/build.gradle` | SDK versions, NDK, Kotlin |
| `android/gradle.properties` | arm64-only build, Hermes, New Architecture, memory |
| `android/app/build.gradle` | Application ID, version, ABI filter, signing note |
| `android/settings.gradle` | Project name and autolinking |
| `android/app/src/main/res/values/strings.xml` | Display name `JARVIS` |
| `android/app/src/main/res/values/colors.xml` | Light launch background |
| `android/app/src/main/res/values-night/colors.xml` | Dark launch background |
| `android/app/src/main/res/values/styles.xml` | Theme with brand window background |
| `.github/workflows/android-ci.yml` | JavaScript checks and arm64 debug APK build |
| `.gitignore` | Build, signing, model, report, and environment exclusions |
| `Makefile` | Local verification and development shortcuts |

The standard React Native debug keystore is retained at `android/app/debug.keystore`. Release signing
with a protected keystore is a Phase 13 task.

## Android configuration

- Application ID and namespace: `com.jarvis.assistant`
- Version: `0.1.0`, versionCode `1`
- Minimum SDK: 26
- Compile and target SDK: 37
- Native ABI: `arm64-v8a` only
- New Architecture: enabled
- Hermes: enabled
- Edge-to-edge: enabled
- INTERNET permission: present for Metro in debug and for explicit model downloads later
- `android:allowBackup="false"` retained
- No accessibility, notification-listener, overlay, microphone, or foreground-service permissions are
  declared yet. They are added and explained in the phases that implement them.

## Phase 2 interface

The launch shell is intentionally small and honest. It renders:

- The JARVIS wordmark and a static brand orb.
- A live Android API level from `Platform.Version`.
- Application shell status.
- Explicit `Not connected` values for local inference and voice.
- A statement that cloud uploads are disabled.
- A footer identifying Phase 2 of 13.

It has no fake chat, no inactive voice button, and no simulated device controls. Light and dark themes
use only the approved palette.

## CI workflow

Workflow: `.github/workflows/android-ci.yml`

Triggers:

- Push to `main`
- Pull requests
- Manual dispatch

Jobs:

1. **JavaScript checks** - checkout, Node 24, `npm ci`, type check, lint, Jest, production bundle.
2. **Android debug APK** - JDK 17, Node 24, Gradle wrapper validation, Android SDK setup, SDK package
   installation, `npm ci`, Gradle cache, `:app:assembleDebug` for `arm64-v8a`, APK verification, artifact
   upload.

SDK packages installed explicitly:

```text
platform-tools
platforms;android-37.0
build-tools;37.0.0
ndk;28.2.13676358
cmake;3.22.1
```

The workflow was checked with `actionlint` 1.7.12 and parsed as valid YAML. Existence of the SDK package
IDs was checked against Google's `repository2-3.xml` on 2026-12-12.

## Commands used

```bash
npm install --no-audit --no-fund
npm run typecheck
npm run lint
npm test -- --runInBand
npm run bundle:android
npx react-native config
cd android && ./gradlew --version
actionlint .github/workflows/android-ci.yml
```

## Test results

| Test | Result |
| --- | --- |
| npm install | Pass, 861 packages |
| TypeScript | Pass |
| ESLint | Pass, zero warnings |
| Jest | Pass, 1 suite and 1 test |
| Metro production bundle | Pass, 1.7 MB |
| React Native config | Pass, safe-area-context autolinking detected |
| Gradle wrapper | Pass, Gradle 9.4.1 on JDK 21 locally; CI uses JDK 17 |
| Workflow YAML and expressions | Pass, `actionlint` |
| SDK package IDs | All four verified against Google's SDK repository |
| Gradle `assembleDebug` | **Not run** - Android SDK unavailable in Termux |
| Install and launch on device | **Not run** - APK not built yet |

Raw command evidence is recorded in [PHASE-02-VERIFICATION.txt](PHASE-02-VERIFICATION.txt).

## How to finish the Phase 2 gate

### 1. Configure Git and push to GitHub

```bash
cd ~/jarvis
git config user.name "Your Name"
git config user.email "you@example.com"
git add .
git commit -m "phase-2: React Native shell and Android CI"
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/JARVIS.git
git push -u origin main
```

Create the empty GitHub repository first. Do not commit a keystore or `.env` file.

### 2. Run CI

The push triggers the workflow automatically. A manual run is also possible from the Actions tab or:

```bash
gh workflow run android-ci.yml
```

### 3. Download the APK

GitHub web interface:

1. Open the repository.
2. Select **Actions**.
3. Open the latest **Android CI** run.
4. Download **jarvis-debug-apk** from the **Artifacts** section.

GitHub CLI:

```bash
gh run list --workflow=android-ci.yml
gh run download <run-id> -n jarvis-debug-apk -D artifacts
```

### 4. Install and launch

Debug React Native APKs load JavaScript from Metro, so start Metro on the phone and reverse the port:

```bash
adb install -r artifacts/app-debug.apk
adb reverse tcp:8081 tcp:8081
npm start
adb shell am start -n com.jarvis.assistant/.MainActivity
```

For wireless debugging, pair and connect first:

```bash
adb pair <phone-ip>:<pairing-port>
adb connect <phone-ip>:<adb-port>
```

Inspect logs:

```bash
adb logcat -s ReactNativeJS:V ReactNative:V AndroidRuntime:E
```

The app should show the JARVIS launch shell with Android API 33 and the three subsystem statuses.

### 5. Record the result

Capture the CI run URL, artifact size, install result, and launch log. Phase 2 can then be marked
complete and Phase 3 can start.

## Known risks and mitigations

- **API 37 directory naming:** install `platforms;android-37.0` and create the `android-37` alias. The
  workflow includes both.
- **JDK mismatch:** CI pins Temurin 17. Local JDK 21 is only used for the Gradle wrapper check.
- **Native build size/time:** only arm64 is built; Gradle and npm caches are enabled; job timeout is 75
  minutes.
- **Debug APK needs Metro:** expected for React Native debug builds. A standalone test APK and release
  signing belong to Phase 13.
- **New Architecture native modules:** all custom native modules from Phase 4 onward must be
  TurboModules or Fabric components with regenerated codegen. This is planned into the architecture.
- **Default app icon:** still the React Native template icon. The JARVIS icon and splash are completed
  with the UI and release phases.

## Next phase

Phase 3 implements the full JARVIS interface: navigation, Home, AI Chat, Model Manager, Settings, About,
Privacy Policy, the animated orb and waveform, and light/dark theme coverage. It starts only after the
Phase 2 CI build and device launch gate is satisfied.
