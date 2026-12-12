import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { DiagnosticsCard } from '../components/DiagnosticsCard';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionCard } from '../components/SectionCard';
import { APP_INFO } from '../config/app';
import { useAppState, type ThemePreference } from '../state/AppState';
import type { Theme } from '../theme/colors';
import type { SecondaryName } from '../navigation/types';

type SettingsScreenProps = {
  onOpenSecondary: (screen: SecondaryName) => void;
};

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string }> = [
  { value: 'system', label: 'Follow system' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

type LinkRowProps = {
  label: string;
  value?: string;
  theme: Theme;
  onPress: () => void;
};

function LinkRow({ label, value, theme, onPress }: LinkRowProps) {
  return (
    <Pressable
      accessibilityLabel={`Open ${label}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.linkRow,
        { borderColor: theme.border, opacity: pressed ? 0.65 : 1 },
      ]}
    >
      <Text style={[styles.linkLabel, { color: theme.text }]}>{label}</Text>
      <Text style={[styles.linkValue, { color: theme.muted }]}>
        {value ? `${value}  ` : ''}
        {'\u203A'}
      </Text>
    </Pressable>
  );
}

export function SettingsScreen({ onOpenSecondary }: SettingsScreenProps) {
  const {
    theme,
    themePreference,
    setThemePreference,
    showTimestamps,
    setShowTimestamps,
    messages,
    clearConversation,
  } = useAppState();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader
        eyebrow="PREFERENCES"
        title="Settings"
        subtitle="Controls on this screen apply immediately and reset when the app restarts."
        theme={theme}
      />

      <SectionCard title="APPEARANCE" theme={theme}>
        {THEME_OPTIONS.map(option => {
          const selected = themePreference === option.value;
          return (
            <Pressable
              accessibilityLabel={`Theme ${option.label}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              key={option.value}
              onPress={() => setThemePreference(option.value)}
              style={({ pressed }) => [
                styles.optionRow,
                { opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <Text style={[styles.optionLabel, { color: theme.text }]}>
                {option.label}
              </Text>
              <View
                style={[
                  styles.radio,
                  {
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}
              >
                {selected ? (
                  <View
                    style={[styles.radioDot, { backgroundColor: theme.accent }]}
                  />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </SectionCard>

      <SectionCard title="CONVERSATION" theme={theme}>
        <View style={[styles.switchRow, { borderColor: theme.border }]}>
          <View style={styles.switchText}>
            <Text style={[styles.optionLabel, { color: theme.text }]}>
              Show timestamps
            </Text>
            <Text style={[styles.optionHint, { color: theme.muted }]}>
              Display the send time on each message.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Show timestamps"
            onValueChange={setShowTimestamps}
            thumbColor={showTimestamps ? theme.accent : theme.muted}
            trackColor={{ false: theme.border, true: theme.panelStrong }}
            value={showTimestamps}
          />
        </View>
        <ActionButton
          accessibilityLabel="Clear conversation"
          disabled={messages.length === 0}
          label="Clear conversation"
          onPress={clearConversation}
          theme={theme}
          variant="secondary"
          style={styles.clearButton}
        />
      </SectionCard>

      <SectionCard title="INFORMATION" theme={theme}>
        <LinkRow
          label="About JARVIS"
          onPress={() => onOpenSecondary('about')}
          theme={theme}
          value={`v${APP_INFO.version}`}
        />
        <LinkRow
          label="Privacy"
          onPress={() => onOpenSecondary('privacy')}
          theme={theme}
        />
      </SectionCard>

      <DiagnosticsCard theme={theme} />

      <Text style={[styles.footer, { color: theme.muted }]}>
        {APP_INFO.name} {APP_INFO.version} ({APP_INFO.versionCode}) ·{' '}
        {APP_INFO.applicationId}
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
  optionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  optionHint: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  radio: {
    alignItems: 'center',
    borderRadius: 9,
    borderWidth: 1,
    height: 18,
    justifyContent: 'center',
    width: 18,
  },
  radioDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  switchRow: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  switchText: {
    flex: 1,
  },
  clearButton: {
    marginTop: 14,
  },
  linkRow: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 46,
  },
  linkLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  linkValue: {
    fontSize: 13,
  },
  footer: {
    fontSize: 10,
    letterSpacing: 0.3,
    marginTop: 18,
    textAlign: 'center',
  },
});
