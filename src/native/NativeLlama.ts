import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/**
 * Bridge to the JARVIS llama.cpp native engine.
 *
 * The module reports the bundled llama.cpp build. Model loading and inference
 * arrive in later phases; this module only exposes the linked engine so the UI
 * can show a truthful connection state.
 */
export interface Spec extends TurboModule {
  getEngineVersion(): string;
}

// `get` instead of `getEnforcing` keeps Jest and non-Android environments safe.
export default TurboModuleRegistry.get<Spec>('NativeLlama');
