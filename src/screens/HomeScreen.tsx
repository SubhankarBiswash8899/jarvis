import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { Orb } from '../components/Orb';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionCard } from '../components/SectionCard';
import { StatusRow } from '../components/StatusRow';
import { APP_INFO } from '../config/app';
import { describeEngine } from '../native/engine';
import { useEngineStatus } from '../native/useEngineStatus';
import { useAppState } from '../state/AppState';
import type { TabName } from '../navigation/types';

type HomeScreenProps = {
  onNavigate: (tab: TabName) => void;
};

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  const { theme, messages } = useAppState();
  const { engine, check } = useEngineStatus();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader
        eyebrow={`PHASE ${APP_INFO.phase} OF ${APP_INFO.totalPhases}`}
        title="JARVIS"
        subtitle="Offline intelligence, on your device."
        theme={theme}
      />

      <View style={styles.hero}>
        <Orb theme={theme} />
      </View>

      <SectionCard title="SYSTEM STATUS" theme={theme}>
        <StatusRow
          label="Platform"
          value={`Android API ${Platform.Version}`}
          theme={theme}
        />
        <StatusRow
          label="Architecture"
          value={APP_INFO.targetAbi}
          theme={theme}
        />
        <StatusRow
          label="Local inference"
          value={describeEngine(engine)}
          tone={engine.linked ? 'positive' : 'muted'}
          theme={theme}
        />
        <StatusRow
          label="Voice services"
          value="Not connected"
          tone="muted"
          theme={theme}
        />
        <StatusRow
          label="Cloud uploads"
          value="Disabled"
          tone="positive"
          theme={theme}
        />
        <StatusRow
          label="Conversation log"
          value={
            messages.length === 0
              ? 'Empty'
              : `${messages.length} message${messages.length === 1 ? '' : 's'}`
          }
          theme={theme}
        />
      </SectionCard>

      <View style={styles.actions}>
        <ActionButton
          accessibilityLabel="Open chat"
          label="Open chat"
          onPress={() => onNavigate('chat')}
          theme={theme}
        />
        <ActionButton
          accessibilityLabel="Open models"
          label="Manage models"
          onPress={() => onNavigate('models')}
          theme={theme}
          variant="secondary"
        />
        <ActionButton
          accessibilityLabel="Check engine"
          label={engine.checking ? 'Checking…' : 'Check engine'}
          onPress={check}
          theme={theme}
          variant="secondary"
          disabled={engine.checking}
        />
        <ActionButton
          accessibilityLabel="Open settings"
          label="Settings"
          onPress={() => onNavigate('settings')}
          theme={theme}
          variant="secondary"
        />
      </View>

      <Text style={[styles.note, { color: theme.muted }]}>
        JARVIS runs locally. No account, no cloud fallback, and no hidden
        uploads. Native inference, voice, and device actions arrive in later
        phases and will be visible here when connected.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 4,
  },
  actions: {
    gap: 10,
    marginTop: 18,
  },
  note: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 18,
    textAlign: 'center',
  },
});
