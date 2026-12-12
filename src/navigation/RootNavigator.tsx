import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AboutScreen } from '../screens/AboutScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ModelsScreen } from '../screens/ModelsScreen';
import { PrivacyScreen } from '../screens/PrivacyScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useAppState } from '../state/AppState';
import type { Theme } from '../theme/colors';
import type { SecondaryName, TabName } from './types';

const TABS: Array<{ name: TabName; label: string }> = [
  { name: 'home', label: 'Home' },
  { name: 'chat', label: 'Chat' },
  { name: 'models', label: 'Models' },
  { name: 'settings', label: 'Settings' },
];

type TabBarProps = {
  active: TabName;
  onSelect: (tab: TabName) => void;
  theme: Theme;
};

function TabBar({ active, onSelect, theme }: TabBarProps) {
  return (
    <View style={[styles.tabBar, { borderColor: theme.border }]}>
      {TABS.map(tab => {
        const selected = tab.name === active;
        const dotStyle = {
          backgroundColor: selected ? theme.accent : 'transparent',
          borderColor: selected ? theme.accent : theme.border,
        };
        return (
          <Pressable
            accessibilityLabel={`${tab.label} tab`}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            key={tab.name}
            onPress={() => onSelect(tab.name)}
            style={({ pressed }) => [
              styles.tab,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <View style={[styles.tabDot, dotStyle]} />
            <Text
              style={[
                styles.tabLabel,
                selected ? styles.tabLabelActive : styles.tabLabelInactive,
                { color: selected ? theme.text : theme.muted },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function RootNavigator() {
  const { theme } = useAppState();
  const [tab, setTab] = useState<TabName>('home');
  const [secondary, setSecondary] = useState<SecondaryName | null>(null);

  let content: React.ReactNode;
  if (secondary === 'about') {
    content = <AboutScreen onBack={() => setSecondary(null)} />;
  } else if (secondary === 'privacy') {
    content = <PrivacyScreen onBack={() => setSecondary(null)} />;
  } else if (tab === 'chat') {
    content = <ChatScreen onOpenModels={() => setTab('models')} />;
  } else if (tab === 'models') {
    content = <ModelsScreen />;
  } else if (tab === 'settings') {
    content = <SettingsScreen onOpenSecondary={setSecondary} />;
  } else {
    content = <HomeScreen onNavigate={setTab} />;
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      <View style={styles.content}>{content}</View>
      {secondary ? null : (
        <TabBar active={tab} onSelect={setTab} theme={theme} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingBottom: 4,
    paddingTop: 8,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
    minHeight: 48,
  },
  tabDot: {
    borderRadius: 4,
    borderWidth: 1,
    height: 8,
    width: 8,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  tabLabelInactive: {
    fontWeight: '500',
  },
});
