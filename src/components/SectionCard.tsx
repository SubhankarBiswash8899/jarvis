import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Theme } from '../theme/colors';

type SectionCardProps = {
  title?: string;
  theme: Theme;
  children: React.ReactNode;
  footer?: string;
};

export function SectionCard({
  title,
  theme,
  children,
  footer,
}: SectionCardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.panel, borderColor: theme.border },
      ]}
    >
      {title ? (
        <Text style={[styles.title, { color: theme.secondary }]}>{title}</Text>
      ) : null}
      {children}
      {footer ? (
        <Text style={[styles.footer, { color: theme.muted }]}>{footer}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginBottom: 10,
  },
  footer: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 10,
  },
});
