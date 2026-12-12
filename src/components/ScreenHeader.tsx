import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Theme } from '../theme/colors';

type ScreenHeaderProps = {
  theme: Theme;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
};

export function ScreenHeader({
  theme,
  eyebrow,
  title,
  subtitle,
  onBack,
}: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={onBack}
          style={styles.back}
        >
          <Text style={[styles.backLabel, { color: theme.secondary }]}>
            {'\u2039 Back'}
          </Text>
        </Pressable>
      ) : null}
      {eyebrow ? (
        <Text style={[styles.eyebrow, { color: theme.secondary }]}>
          {eyebrow}
        </Text>
      ) : null}
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: theme.muted }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.4,
    marginBottom: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '300',
    letterSpacing: 1.2,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
});
