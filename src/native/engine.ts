import NativeLlama from './NativeLlama';

export type EngineStatus = {
  linked: boolean;
  version: string | null;
};

/**
 * Reads the llama.cpp version from the native module.
 *
 * Returns a disconnected status when the module is absent (Jest, unsupported
 * builds) or the native call fails. The UI must never claim inference is ready
 * based on this alone: a model also has to be loaded in Phase 5.
 */
export function getEngineStatus(): EngineStatus {
  try {
    if (!NativeLlama || typeof NativeLlama.getEngineVersion !== 'function') {
      return { linked: false, version: null };
    }

    const version = NativeLlama.getEngineVersion();

    if (typeof version !== 'string' || version.length === 0) {
      return { linked: false, version: null };
    }

    return { linked: true, version };
  } catch {
    return { linked: false, version: null };
  }
}

export function describeEngine(status: EngineStatus): string {
  return status.linked && status.version
    ? `llama.cpp ${status.version}`
    : 'Not linked';
}
