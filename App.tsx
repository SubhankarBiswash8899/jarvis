/**
 * JARVIS application root.
 *
 * The Phase 3 interface provides navigation, the live shell status, the
 * conversation layout, the model manager, settings, and privacy pages. No
 * assistant capability is simulated: inference, voice, and device actions
 * report their real connection state.
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { logDiag } from './src/native/diagnostics';
import { AppStateProvider, useAppState } from './src/state/AppState';
import { palette } from './src/theme/colors';

type BoundaryProps = {
  children: React.ReactNode;
};

type BoundaryState = {
  error: Error | null;
};

/**
 * Last-resort UI boundary. A render failure shows the error on screen and
 * records it instead of leaving a blank window or terminating the app.
 */
class RootErrorBoundary extends React.Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    logDiag(`ui:error: ${error.stack || error.message}`);
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.fallback}>
          <Text style={styles.fallbackTitle}>JARVIS hit a startup error</Text>
          <Text selectable style={styles.fallbackBody}>
            {String(this.state.error.message || this.state.error)}
          </Text>
          <Text style={styles.fallbackHint}>
            A diagnostic log is saved to Download/jarvis-diag.txt
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

function ThemedApplication() {
  const { theme } = useAppState();

  useEffect(() => {
    logDiag('ui:react:mounted');
  }, []);

  return (
    <>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </>
  );
}

function App() {
  return (
    <RootErrorBoundary>
      <SafeAreaProvider>
        <AppStateProvider>
          <ThemedApplication />
        </AppStateProvider>
      </SafeAreaProvider>
    </RootErrorBoundary>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: palette.background,
    flex: 1,
    justifyContent: 'center',
    padding: 28,
  },
  fallbackTitle: {
    color: palette.primaryDark,
    fontSize: 18,
    fontWeight: '700',
  },
  fallbackBody: {
    color: palette.primaryDark,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  fallbackHint: {
    color: palette.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 16,
  },
});

export default App;
