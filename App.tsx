/**
 * JARVIS application root.
 *
 * Phase 2 provides the themed launch shell. Phase 3 introduces navigation and
 * the production screens. No simulated assistant features are present here.
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BootstrapScreen } from './src/screens/BootstrapScreen';
import { getTheme } from './src/theme/colors';

function App() {
  const theme = getTheme(useColorScheme());

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <BootstrapScreen theme={theme} />
    </SafeAreaProvider>
  );
}

export default App;
