import { NativeModules } from 'react-native';

type DiagLogNativeModule = {
  write(message: string): void;
  read(): Promise<string>;
  exportToDownloads(): Promise<boolean>;
};

/**
 * Diagnostics are optional. Every call degrades to a no-op when the native
 * module is absent (Jest, non-Android) so the app shell never depends on them.
 */
function getDiagModule(): DiagLogNativeModule | null {
  try {
    const module = NativeModules.DiagLog as
      | Partial<DiagLogNativeModule>
      | undefined;

    if (module && typeof module.write === 'function') {
      return module as DiagLogNativeModule;
    }
  } catch {
    // Ignore: diagnostics must never break the caller.
  }

  return null;
}

export function logDiag(message: string): void {
  try {
    getDiagModule()?.write(message);
  } catch {
    // Ignore.
  }
}

export async function readDiagLog(): Promise<string> {
  try {
    const module = getDiagModule();

    if (!module) {
      return '';
    }

    return await module.read();
  } catch (error) {
    return `could not read diagnostics: ${String(error)}`;
  }
}

export async function exportDiagLog(): Promise<boolean> {
  try {
    const module = getDiagModule();

    if (!module) {
      return false;
    }

    return await module.exportToDownloads();
  } catch {
    return false;
  }
}
