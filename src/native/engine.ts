import { getNativeLlama } from './NativeLlama';
import { logDiag } from './diagnostics';

export type EngineStatus = {
  checked: boolean;
  checking: boolean;
  linked: boolean;
  version: string | null;
  detail: string;
};

export const UNCHECKED_ENGINE_STATUS: EngineStatus = {
  checked: false,
  checking: false,
  linked: false,
  version: null,
  detail: '',
};

function errorText(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

/**
 * Asks the native module for the linked llama.cpp version.
 *
 * Never throws: a missing module, a rejected promise, or a native error all
 * degrade to an unchecked/disconnected status. A linked engine still does not
 * mean inference is ready; a model must also be loaded in Phase 5.
 */
export async function getEngineStatus(): Promise<EngineStatus> {
  logDiag('engine:status:start');

  try {
    const native = getNativeLlama();

    if (!native) {
      logDiag('engine:status:module-missing');
      return {
        checked: true,
        checking: false,
        linked: false,
        version: null,
        detail: 'native module not registered',
      };
    }

    const version = await native.getEngineVersion();

    if (typeof version !== 'string' || version.length === 0) {
      logDiag('engine:status:empty-version');
      return {
        checked: true,
        checking: false,
        linked: false,
        version: null,
        detail: 'native engine returned no version',
      };
    }

    logDiag(`engine:status:linked ${version}`);

    return {
      checked: true,
      checking: false,
      linked: true,
      version,
      detail: '',
    };
  } catch (error) {
    const detail = errorText(error);
    logDiag(`engine:status:error ${detail}`);

    return {
      checked: true,
      checking: false,
      linked: false,
      version: null,
      detail,
    };
  }
}

export function describeEngine(status: EngineStatus): string {
  if (status.checking) {
    return 'Checking…';
  }

  if (!status.checked) {
    return 'Not checked';
  }

  return status.linked && status.version
    ? `llama.cpp ${status.version}`
    : 'Not linked';
}
