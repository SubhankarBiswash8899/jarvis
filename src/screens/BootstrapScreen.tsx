import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Theme } from '../theme/colors';

type BootstrapScreenProps = {
  theme: Theme;
};

type StatusRowProps = {
  label: string;
  value: string;
  theme: Theme;
};

function StatusRow({ label, value, theme }: StatusRowProps) {
  return (
    <View style={[styles.statusRow, { borderColor: theme.border }]}>
      <Text style={[styles.statusLabel, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.statusValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

/**
 * Phase 2 launch shell.
 *
 * This screen intentionally contains no simulated assistant behaviour. It
 * proves that React Native, Hermes, the native Android container, and the
 * brand theme are running. Phase 3 replaces it with the real interface.
 */
export function BootstrapScreen({ theme }: BootstrapScreenProps) {
  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'bottom']}
    >
      <View style={styles.content}>
        <View style={styles.hero}>
          <Text style={[styles.kicker, { color: theme.secondary }]}>
            PERSONAL AI SYSTEM
          </Text>

          <View
            style={[styles.orbOuter, { borderColor: theme.border }]}
            accessible
            accessibilityLabel="JARVIS assistant orb"
          >
            <View style={[styles.orbMiddle, { borderColor: theme.accent }]}>
              <View
                style={[styles.orbCore, { backgroundColor: theme.accent }]}
              />
            </View>
          </View>

          <Text
            testID="jarvis-title"
            style={[styles.title, { color: theme.text }]}
          >
            JARVIS
          </Text>
          <Text style={[styles.subtitle, { color: theme.secondary }]}>
            Offline intelligence, on your device.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.panel, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <View
              style={[styles.statusDot, { backgroundColor: theme.accent }]}
            />
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              APPLICATION SHELL ONLINE
            </Text>
          </View>

          <StatusRow
            label="Platform"
            value={`Android API ${Platform.Version}`}
            theme={theme}
          />
          <StatusRow label="Architecture" value="arm64-v8a" theme={theme} />
          <StatusRow
            label="Local inference"
            value="Not connected"
            theme={theme}
          />
          <StatusRow
            label="Voice services"
            value="Not connected"
            theme={theme}
          />
          <StatusRow label="Cloud uploads" value="Disabled" theme={theme} />
        </View>

        <Text style={[styles.footer, { color: theme.muted }]}>
          Phase 2 of 13. AI, voice, and device actions are added in later
          phases.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 28,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 24,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 3,
    marginBottom: 28,
  },
  orbOuter: {
    alignItems: 'center',
    borderRadius: 68,
    borderWidth: 1,
    height: 136,
    justifyContent: 'center',
    width: 136,
  },
  orbMiddle: {
    alignItems: 'center',
    borderRadius: 50,
    borderWidth: 1,
    height: 100,
    justifyContent: 'center',
    width: 100,
  },
  orbCore: {
    borderRadius: 25,
    height: 50,
    width: 50,
  },
  title: {
    fontSize: 46,
    fontWeight: '300',
    letterSpacing: 7,
    marginTop: 28,
  },
  subtitle: {
    fontSize: 14,
    letterSpacing: 0.3,
    marginTop: 10,
    textAlign: 'center',
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 8,
  },
  statusDot: {
    borderRadius: 4,
    height: 8,
    marginRight: 10,
    width: 8,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  statusRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  statusLabel: {
    fontSize: 13,
  },
  statusValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  footer: {
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 16,
    textAlign: 'center',
  },
});
