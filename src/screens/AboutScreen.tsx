import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionCard } from '../components/SectionCard';
import { StatusRow } from '../components/StatusRow';
import { APP_INFO } from '../config/app';
import { useAppState } from '../state/AppState';

type AboutScreenProps = {
  onBack: () => void;
};

export function AboutScreen({ onBack }: AboutScreenProps) {
  const { theme } = useAppState();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader
        eyebrow="ABOUT"
        onBack={onBack}
        subtitle="An offline-first personal AI assistant for Android."
        theme={theme}
        title="JARVIS"
      />

      <SectionCard title="BUILD" theme={theme}>
        <StatusRow label="Version" value={APP_INFO.version} theme={theme} />
        <StatusRow
          label="Version code"
          value={String(APP_INFO.versionCode)}
          theme={theme}
        />
        <StatusRow
          label="Application ID"
          value={APP_INFO.applicationId}
          theme={theme}
        />
        <StatusRow
          label="Phase"
          value={`${APP_INFO.phase} of ${APP_INFO.totalPhases}`}
          theme={theme}
        />
        <StatusRow
          label="Architecture"
          value={APP_INFO.targetAbi}
          theme={theme}
        />
        <StatusRow label="Runtime" value={APP_INFO.runtime} theme={theme} />
      </SectionCard>

      <SectionCard title="DESIGN PRINCIPLES" theme={theme}>
        <Text style={[styles.body, { color: theme.text }]}>
          Local inference is the default. There is no paid API and no hidden
          cloud fallback.
        </Text>
        <Text style={[styles.body, { color: theme.text }]}>
          JARVIS never executes arbitrary shell commands. Sensitive actions
          require explicit confirmation before they run.
        </Text>
        <Text style={[styles.body, { color: theme.text }]}>
          Passwords, banking credentials, and authentication fields are never
          captured or stored.
        </Text>
      </SectionCard>

      <SectionCard title="CURRENT LIMITS" theme={theme}>
        <Text style={[styles.body, { color: theme.text }]}>
          The inference engine, voice stack, wake word, foreground service,
          floating assistant, and accessibility actions are not implemented yet.
          Every placeholder in this build says so instead of simulating a
          capability the device cannot yet provide.
        </Text>
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  body: {
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 8,
  },
});
