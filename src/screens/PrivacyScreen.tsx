import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionCard } from '../components/SectionCard';
import { useAppState } from '../state/AppState';

type PrivacyScreenProps = {
  onBack: () => void;
};

export function PrivacyScreen({ onBack }: PrivacyScreenProps) {
  const { theme } = useAppState();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader
        eyebrow="PRIVACY"
        onBack={onBack}
        subtitle="What this build does with your data, stated plainly."
        theme={theme}
        title="Privacy"
      />

      <SectionCard title="THIS BUILD" theme={theme}>
        <Text style={[styles.body, { color: theme.text }]}>
          Conversation text and preferences live in application memory only.
          They are cleared when the process stops. No analytics, advertising
          identifier, or remote logging is present.
        </Text>
        <Text style={[styles.body, { color: theme.text }]}>
          Network access is used for Metro during development. In a release
          build, model files are loaded from local storage with no upload path.
        </Text>
      </SectionCard>

      <SectionCard title="PERMISSIONS" theme={theme}>
        <Text style={[styles.body, { color: theme.text }]}>
          This build requests no microphone, accessibility, notification
          listener, overlay, or foreground-service permission. Each of those is
          added only in the phase that implements its feature, with an in-app
          explanation before the Android prompt.
        </Text>
      </SectionCard>

      <SectionCard title="DATA CONTROLS" theme={theme}>
        <Text style={[styles.body, { color: theme.text }]}>
          Clear the current conversation from Settings. A full export and
          deletion flow, including model files, arrives with the persistent
          storage phase.
        </Text>
        <Text style={[styles.body, { color: theme.text }]}>
          Sensitive actions such as payments, sending messages, or deleting data
          will require explicit confirmation and will be recorded in a local
          audit log.
        </Text>
      </SectionCard>

      <SectionCard title="COMMITMENTS" theme={theme}>
        <Text style={[styles.body, { color: theme.text }]}>
          No hidden cloud fallback. No selling data. No claiming capabilities
          Android denies to third-party applications.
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
