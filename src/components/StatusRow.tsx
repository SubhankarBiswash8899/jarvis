import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Theme } from '../theme/colors';

type StatusRowProps = {
  label: string;
  value: string;
  theme: Theme;
  tone?: 'default' | 'positive' | 'muted';
};

export function StatusRow({
  label,
  value,
  theme,
  tone = 'default',
}: StatusRowProps) {
  const valueColor =
    tone === 'positive'
      ? theme.success
      : tone === 'muted'
      ? theme.muted
      : theme.text;

  return (
    <View style={[styles.row, { borderColor: theme.border }]}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  label: {
    fontSize: 13,
    paddingRight: 16,
  },
  value: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
  },
});
