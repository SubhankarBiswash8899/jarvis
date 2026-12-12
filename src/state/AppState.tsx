import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import {
  getTheme,
  resolveThemeMode,
  type Theme,
  type ThemeMode,
} from '../theme/colors';

export type ThemePreference = 'system' | ThemeMode;

export type ChatMessage = {
  id: string;
  role: 'user' | 'system';
  content: string;
  createdAt: number;
};

type AppStateValue = {
  theme: Theme;
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  showTimestamps: boolean;
  setShowTimestamps: (value: boolean) => void;
  messages: ChatMessage[];
  sendMessage: (content: string) => void;
  clearConversation: () => void;
  selectedModelId: string;
  selectModel: (modelId: string) => void;
};

const MODEL_NOT_CONNECTED_MESSAGE =
  'Local inference is not connected yet. Install a model profile in Models; chat replies arrive with the llama.cpp integration. Your message stays in memory on this device.';

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const systemMode = useColorScheme();
  const [themePreference, setThemePreference] =
    useState<ThemePreference>('system');
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedModelId, setSelectedModelId] = useState('');
  const messageCounter = useRef(0);

  const theme = useMemo(
    () => getTheme(resolveThemeMode(themePreference, systemMode)),
    [themePreference, systemMode],
  );

  const sendMessage = useCallback((content: string) => {
    const trimmed = content.trim();
    if (trimmed.length === 0) {
      return;
    }

    messageCounter.current += 1;
    const userMessage: ChatMessage = {
      id: `message-${messageCounter.current}`,
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
    };

    messageCounter.current += 1;
    const systemMessage: ChatMessage = {
      id: `message-${messageCounter.current}`,
      role: 'system',
      content: MODEL_NOT_CONNECTED_MESSAGE,
      createdAt: Date.now(),
    };

    setMessages(current => [...current, userMessage, systemMessage]);
  }, []);

  const clearConversation = useCallback(() => {
    setMessages([]);
  }, []);

  const selectModel = useCallback((modelId: string) => {
    setSelectedModelId(modelId);
  }, []);

  const value = useMemo<AppStateValue>(
    () => ({
      theme,
      themePreference,
      setThemePreference,
      showTimestamps,
      setShowTimestamps,
      messages,
      sendMessage,
      clearConversation,
      selectedModelId,
      selectModel,
    }),
    [
      theme,
      themePreference,
      showTimestamps,
      messages,
      sendMessage,
      clearConversation,
      selectedModelId,
      selectModel,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (value === null) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return value;
}
