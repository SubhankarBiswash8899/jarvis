# Phase 3 - JARVIS interface

## Objective

Replace the Phase 2 launch shell with the real JARVIS interface: tab navigation, a live home
dashboard, the conversation layout, the model manager, settings, About, and Privacy. The interface
must use only the approved brand palette, support light and dark themes, and never simulate a
capability that is not connected.

## Status

**Complete. Device gate passed.**

TypeScript, ESLint, Prettier, the Android production bundle, and the Jest suite all pass in Termux.
CI run `48932104990` produced the standalone APK, it installed on the CPH2293, and the interface
renders with working tabs, themes, and navigation. Installed hash:
`19b0bd3475fabdde72b40313387b6bd501e05a709d8a6f351a840592dea8dd00`.

## Interface

| Screen | What it does |
| --- | --- |
| Home | Animated idle orb, live Android API level, ABI, subsystem status, conversation count, and quick actions |
| Chat | Session transcript, honest "local model not connected" notice, composer, timestamps, and a link to Models |
| Models | Three GGUF profiles, engine status, selected-profile state, storage summary, and installation steps |
| Settings | Working appearance preference (system/light/dark), timestamp toggle, clear conversation, About and Privacy links |
| About | Version, application ID, runtime, phase, design principles, and current limits |
| Privacy | What this build stores, permissions it does not request, data controls, and commitments |

Tab navigation covers Home, Chat, Models, and Settings. About and Privacy open as secondary screens
with a back control and hide the tab bar while they are shown.

## Honest state model

The interface separates three states everywhere:

- **Implemented:** navigation, theming, layout, session transcript, preferences, model-profile
  selection, and privacy copy.
- **Not connected:** llama.cpp inference, voice services, cloud uploads (deliberately disabled).
- **Not requested:** microphone, accessibility, notification listener, overlay, and foreground
  service permissions.

Chat accepts a message and records it with a clearly labelled system notice. It does not generate a
fake assistant reply. Selecting a model stores a preference only and still shows `NOT INSTALLED`.
No screen claims that inference or voice is running.

The animated orb represents an idle interface element. It does not pulse in response to a
microphone, because no microphone access exists in this phase. The voice waveform arrives with the
voice stack in Phase 7.

## Architecture

```text
App.tsx
  SafeAreaProvider
    AppStateProvider          theme preference, timestamps, session messages, selected model
      RootNavigator           tab state and secondary-screen state
        HomeScreen
        ChatScreen
        ModelsScreen
        SettingsScreen
        AboutScreen
        PrivacyScreen
```

Supporting modules:

| Path | Purpose |
| --- | --- |
| `src/navigation/RootNavigator.tsx` | Dependency-free tab and secondary navigation |
| `src/state/AppState.tsx` | Typed application state and actions |
| `src/theme/colors.ts` | Brand palette, light/dark tokens, theme resolution |
| `src/components/` | Orb, action button, section card, status row, screen header |
| `src/data/models.ts` | Local GGUF profiles and honest `not-installed` status |
| `src/config/app.ts` | Version, phase, identifier, and runtime metadata |
| `__tests__/App.test.tsx` | Renderer tests for navigation, chat, models, theme, and privacy pages |

No navigation library, storage library, or other runtime dependency was added. Navigation is a small
typed state machine and all state is in memory. Persistent storage belongs to Phase 12 and the native
engine phases.

## Theming

Only the four approved brand colours are used:

```text
#F0EFE0  background
#83D7EA  accent
#4688BD  secondary
#304B8E  primary dark
```

All muted, border, panel, and pressed values are alpha variants of those colours. The `system`
preference follows the Android colour scheme; `light` and `dark` override it immediately.

## Accessibility

- Every tab, button, text field, radio option, and switch has an accessibility label and role.
- Selected tabs and theme options expose `selected` and `checked` state.
- The send button exposes its disabled state and refuses empty input.
- Status rows are text, not colour-only indicators.
- Scrolling screens disable the vertical scroll indicator but keep normal scroll behaviour.

## Local verification

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass |
| `npm run lint` | Pass, zero warnings |
| Prettier check | Pass |
| `npm test -- --runInBand` | Pass, 1 suite, 6 tests |
| `npm run bundle:android` | Pass, 1.7 MB |
| Renderer tests | Home, all tabs, chat transcript, model selection, theme switch, About/Privacy navigation |

Raw evidence: [PHASE-03-VERIFICATION.txt](PHASE-03-VERIFICATION.txt).

CI run `48932104990` built the debug and standalone release APKs, and the installed package hash
matched the release artifact on the CPH2293. Raw results are in
[PHASE-03-VERIFICATION.txt](PHASE-03-VERIFICATION.txt).

## Known limits

- Conversation text and preferences reset when the process stops.
- No model file import, hash verification, or load controls until the native engine exists.
- No streaming reply, waveform, wake word, overlay, or accessibility service.
- The launcher icon and splash screen are still the React Native defaults.
- Device rendering, font scaling, and safe-area behaviour must be confirmed on the CPH2293 screen.

## Next phase

Phase 4 integrates llama.cpp as an arm64 native library with a TurboModule boundary. Phase 5 loads a
quantized GGUF file and reports memory use. Phase 6 connects streaming chat and durable memory to the
interface built here.
