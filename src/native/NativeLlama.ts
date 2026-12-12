import { TurboModuleRegistry, type TurboModule } from 'react-native';

/**
 * Bridge to the JARVIS llama.cpp native engine.
 *
 * The module is looked up lazily and defensively. Importing this file must
 * never touch the TurboModule registry, because a failure there happens during
 * JavaScript bundle evaluation and can terminate the app before any UI exists.
 *
 * Model loading and inference arrive in later phases; this module only reports
 * the linked engine version.
 */
export interface Spec extends TurboModule {
  getEngineVersion(): Promise<string>;
}

let cached: Spec | null | undefined;

export function getNativeLlama(): Spec | null {
  if (cached !== undefined) {
    return cached;
  }

  try {
    cached = TurboModuleRegistry.get<Spec>('NativeLlama') ?? null;
  } catch {
    cached = null;
  }

  return cached;
}
