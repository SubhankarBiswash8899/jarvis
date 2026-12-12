import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { exportDiagLog, readDiagLog } from '../native/diagnostics';
import { describeEngine } from '../native/engine';
import { useEngineStatus } from '../native/useEngineStatus';
import type { Theme } from '../theme/colors';
import { ActionButton } from './ActionButton';
import { SectionCard } from './SectionCard';

type DiagnosticsCardProps = {
  theme: Theme;
};

/**
 * On-device diagnostics for the native engine phase.
 *
 * The engine check is deliberately manual here: if the native bridge is the
 * cause of a crash, the app still launches and the log survives in
 * Download/jarvis-diag.txt.
 */
export function DiagnosticsCard({ theme }: DiagnosticsCardProps) {
  const { engine, check } = useEngineStatus();
  const [log, setLog] = useState('');
  const [status, setStatus] = useState('');

  const handleCheck = async () => {
    setStatus('Checking native engine…');
    const result = await check();
    setStatus(
      result.linked
        ? `Native engine responded: ${result.version}`
        : `Native engine unavailable: ${result.detail || 'unknown reason'}`,
    );
  };

  const handleRead = async () => {
    const text = await readDiagLog();
    setLog(text || 'Log is empty.');
    setStatus('Log refreshed.');
  };

  const handleExport = async () => {
    const saved = await exportDiagLog();
    setStatus(
      saved
        ? 'Saved to Download/jarvis-diag.txt'
        : 'Could not write to Downloads',
    );
  };

  return (
    <SectionCard title="DIAGNOSTICS" theme={theme}>
      <Text style={[styles.line, { color: theme.muted }]}>
        Engine: {describeEngine(engine)}
      </Text>
      {engine.detail ? (
        <Text selectable style={[styles.detail, { color: theme.secondary }]}>
          {engine.detail}
        </Text>
      ) : null}

      <ActionButton
        accessibilityLabel="Check engine"
        label="Check engine"
        onPress={handleCheck}
        theme={theme}
        style={styles.button}
      />

      <View style={styles.row}>
        <ActionButton
          accessibilityLabel="Refresh diagnostics log"
          label="Refresh log"
          onPress={handleRead}
          theme={theme}
          variant="secondary"
          style={styles.half}
        />
        <ActionButton
          accessibilityLabel="Export diagnostics log"
          label="Export log"
          onPress={handleExport}
          theme={theme}
          variant="secondary"
          style={styles.half}
        />
      </View>

      {status ? (
        <Text style={[styles.status, { color: theme.secondary }]}>
          {status}
        </Text>
      ) : null}

      {log ? (
        <Text
          selectable
          style={[
            styles.log,
            { borderColor: theme.border, color: theme.muted },
          ]}
        >
          {log}
        </Text>
      ) : null}

      <Text style={[styles.hint, { color: theme.muted }]}>
        Startup steps are mirrored to Download/jarvis-diag.txt, so the last
        recorded line survives a native crash.
      </Text>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  line: {
    fontSize: 13,
    lineHeight: 19,
  },
  detail: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  button: {
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  half: {
    flex: 1,
  },
  status: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
  log: {
    borderWidth: 1,
    borderRadius: 12,
    fontFamily: 'monospace',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 12,
    maxHeight: 260,
    padding: 10,
  },
  hint: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 10,
  },
});
