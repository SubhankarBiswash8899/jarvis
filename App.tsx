/**
 * JARVIS application root.
 *
 * The Phase 3 interface provides navigation, the live shell status, the
 * conversation layout, the model manager, settings, and privacy pages. No
 * assistant capability is simulated: inference, voice, and device actions
 * report their real connection state.
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AppStateProvider, useAppState } from './src/state/AppState';

function ThemedApplication() {
  const { theme } = useAppState();

  return (
    <>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <ThemedApplication />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

export default App;
