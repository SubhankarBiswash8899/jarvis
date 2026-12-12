import { useCallback, useState } from 'react';
import {
  UNCHECKED_ENGINE_STATUS,
  getEngineStatus,
  type EngineStatus,
} from './engine';

/**
 * Engine checks are user initiated in this diagnostic build. That keeps the
 * app launch path free of native calls, so a crash inside the bridge cannot
 * prevent the interface from starting.
 */
export function useEngineStatus() {
  const [engine, setEngine] = useState<EngineStatus>(UNCHECKED_ENGINE_STATUS);

  const check = useCallback(async () => {
    setEngine(previous => ({ ...previous, checking: true }));

    const status = await getEngineStatus();

    setEngine(status);

    return status;
  }, []);

  return { engine, check };
}
