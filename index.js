/**
 * @format
 */

import { AppRegistry, NativeModules } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Report uncaught JavaScript failures to the on-device diagnostic log. This
// only runs when an error happens, so startup never depends on the module.
const errorUtils = global.ErrorUtils;

if (errorUtils && typeof errorUtils.setGlobalHandler === 'function') {
  const previousHandler = errorUtils.getGlobalHandler
    ? errorUtils.getGlobalHandler()
    : null;

  errorUtils.setGlobalHandler((error, isFatal) => {
    try {
      NativeModules.DiagLog?.write(
        `js:${isFatal ? 'fatal' : 'error'}: ${error?.stack || String(error)}`,
      );
    } catch {
      // Diagnostics must never mask the original error.
    }

    if (typeof previousHandler === 'function') {
      previousHandler(error, isFatal);
    }
  });
}

AppRegistry.registerComponent(appName, () => App);
