import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionCard } from '../components/SectionCard';
import { StatusRow } from '../components/StatusRow';
import {
  MODEL_PROFILES,
  TOTAL_MODEL_STORAGE,
  type ModelProfile,
} from '../data/models';
import { useAppState } from '../state/AppState';
import { describeEngine } from '../native/engine';
import { useEngineStatus } from '../native/useEngineStatus';
import type { Theme } from '../theme/colors';

type ModelCardProps = {
  profile: ModelProfile;
  selected: boolean;
  theme: Theme;
  onSelect: (id: string) => void;
};

function ModelCard({ profile, selected, theme, onSelect }: ModelCardProps) {
  return (
    <View
      style={[
        styles.modelCard,
        {
          backgroundColor: selected ? theme.panelStrong : theme.panel,
          borderColor: selected ? theme.accent : theme.border,
        },
      ]}
    >
      <View style={styles.modelHeader}>
        <View style={styles.modelHeading}>
          <Text style={[styles.modelName, { color: theme.text }]}>
            {profile.name}
          </Text>
          <Text style={[styles.modelFamily, { color: theme.muted }]}>
            {profile.family} · {profile.parameters} · {profile.quantization}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: theme.panelStrong, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.badgeText, { color: theme.muted }]}>
            NOT INSTALLED
          </Text>
        </View>
      </View>

      <Text style={[styles.modelDescription, { color: theme.muted }]}>
        {profile.description}
      </Text>

      <View style={styles.modelMeta}>
        <Text style={[styles.metaText, { color: theme.secondary }]}>
          {profile.fileSize} file
        </Text>
        <Text style={[styles.metaText, { color: theme.secondary }]}>
          {profile.recommendedRam} RAM
        </Text>
      </View>

      <ActionButton
        accessibilityLabel={`Select ${profile.name}`}
        disabled={selected}
        label={selected ? 'Selected profile' : 'Select profile'}
        onPress={() => onSelect(profile.id)}
        theme={theme}
        variant={selected ? 'secondary' : 'primary'}
        style={styles.selectButton}
      />
    </View>
  );
}

export function ModelsScreen() {
  const { theme, selectedModelId, selectModel } = useAppState();
  const { engine, check } = useEngineStatus();
  const selectedProfile = MODEL_PROFILES.find(
    profile => profile.id === selectedModelId,
  );

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader
        eyebrow="MODEL MANAGER"
        title="Local models"
        subtitle="GGUF profiles for on-device inference. Nothing is downloaded automatically."
        theme={theme}
      />

      <SectionCard title="ENGINE" theme={theme}>
        <StatusRow
          label="llama.cpp"
          value={describeEngine(engine)}
          tone={engine.linked ? 'positive' : 'muted'}
          theme={theme}
        />
        <ActionButton
          accessibilityLabel="Check engine"
          disabled={engine.checking}
          label={engine.checking ? 'Checking…' : 'Check engine'}
          onPress={check}
          theme={theme}
          variant="secondary"
          style={styles.checkButton}
        />
        <StatusRow
          label="Selected profile"
          value={selectedProfile ? selectedProfile.name : 'None'}
          theme={theme}
        />
        <StatusRow
          label="Installed models"
          value="0"
          tone="muted"
          theme={theme}
        />
        <StatusRow
          label="Model storage"
          value={TOTAL_MODEL_STORAGE}
          theme={theme}
        />
      </SectionCard>

      <Text style={[styles.sectionLabel, { color: theme.secondary }]}>
        AVAILABLE PROFILES
      </Text>

      {MODEL_PROFILES.map(profile => (
        <ModelCard
          key={profile.id}
          onSelect={selectModel}
          profile={profile}
          selected={profile.id === selectedModelId}
          theme={theme}
        />
      ))}

      <SectionCard title="INSTALLATION" theme={theme}>
        <Text style={[styles.instructions, { color: theme.text }]}>
          1. Place a compatible GGUF file in the app model directory.
        </Text>
        <Text style={[styles.instructions, { color: theme.text }]}>
          2. Connect the llama.cpp engine when Phase 4 is available.
        </Text>
        <Text style={[styles.instructions, { color: theme.text }]}>
          3. Verify the file hash, then load the profile from this screen.
        </Text>
        <Text style={[styles.footnote, { color: theme.muted }]}>
          Selecting a profile stores a preference only. It does not claim that a
          model is present or running. Model imports and integrity checks are
          implemented with the native engine.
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
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginBottom: 10,
    marginTop: 22,
  },
  modelCard: {
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  modelHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  modelHeading: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
  },
  modelFamily: {
    fontSize: 11,
    marginTop: 3,
  },
  badge: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  checkButton: {
    marginBottom: 4,
    marginTop: 10,
  },
  modelDescription: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
  modelMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  selectButton: {
    marginTop: 14,
    minHeight: 40,
  },
  instructions: {
    fontSize: 12,
    lineHeight: 20,
  },
  footnote: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 10,
  },
});
