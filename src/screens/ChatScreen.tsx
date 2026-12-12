import React, { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { ActionButton } from '../components/ActionButton';
import { useAppState, type ChatMessage } from '../state/AppState';
import type { Theme } from '../theme/colors';

type ChatScreenProps = {
  onOpenModels: () => void;
};

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

type MessageBubbleProps = {
  message: ChatMessage;
  showTimestamp: boolean;
  theme: Theme;
};

function MessageBubble({ message, showTimestamp, theme }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const timestampColor = isUser ? 'rgba(48, 75, 142, 0.6)' : theme.muted;

  return (
    <View
      style={[
        styles.bubble,
        isUser ? styles.userBubbleWrap : styles.systemBubbleWrap,
      ]}
    >
      <View
        style={[
          styles.bubbleBody,
          {
            backgroundColor: isUser ? theme.accent : theme.panel,
            borderColor: isUser ? theme.accent : theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.role,
            { color: isUser ? theme.onAccent : theme.secondary },
          ]}
        >
          {isUser ? 'YOU' : 'SYSTEM'}
        </Text>
        <Text
          style={[
            styles.messageText,
            { color: isUser ? theme.onAccent : theme.text },
          ]}
        >
          {message.content}
        </Text>
        {showTimestamp ? (
          <Text style={[styles.timestamp, { color: timestampColor }]}>
            {formatTime(message.createdAt)}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function ChatScreen({ onOpenModels }: ChatScreenProps) {
  const { theme, messages, sendMessage, showTimestamps } = useAppState();
  const [draft, setDraft] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const canSend = draft.trim().length > 0;

  function handleSend() {
    if (!canSend) {
      return;
    }
    sendMessage(draft);
    setDraft('');
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <View style={styles.container}>
        <ScreenHeader
          eyebrow="LOCAL CHAT"
          title="Conversation"
          subtitle="Messages stay on this device and last for this session only."
          theme={theme}
        />

        <View
          style={[
            styles.notice,
            { backgroundColor: theme.panel, borderColor: theme.border },
          ]}
        >
          <View style={styles.noticeText}>
            <Text style={[styles.noticeTitle, { color: theme.text }]}>
              Local model not connected
            </Text>
            <Text style={[styles.noticeBody, { color: theme.muted }]}>
              Replies need the llama.cpp engine and an installed GGUF model.
              Until then, sent messages are kept with a system notice.
            </Text>
          </View>
          <ActionButton
            accessibilityLabel="Open models from chat"
            label="Models"
            onPress={onOpenModels}
            theme={theme}
            variant="secondary"
            style={styles.noticeButton}
          />
        </View>

        <FlatList
          contentContainerStyle={styles.listContent}
          data={messages}
          keyExtractor={item => item.id}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No messages yet
              </Text>
              <Text style={[styles.emptyBody, { color: theme.muted }]}>
                Ask JARVIS something to see the conversation layout. Real
                offline replies begin when local inference is connected.
              </Text>
            </View>
          }
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          ref={listRef}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              showTimestamp={showTimestamps}
              theme={theme}
            />
          )}
          showsVerticalScrollIndicator={false}
          style={styles.list}
        />

        <View
          style={[
            styles.composer,
            { backgroundColor: theme.panel, borderColor: theme.border },
          ]}
        >
          <TextInput
            accessibilityLabel="Message input"
            multiline
            onChangeText={setDraft}
            placeholder="Type a message"
            placeholderTextColor={theme.muted}
            style={[styles.input, { color: theme.text }]}
            value={draft}
          />
          <Pressable
            accessibilityLabel="Send message"
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSend }}
            disabled={!canSend}
            onPress={handleSend}
            style={({ pressed }) => [
              styles.send,
              {
                backgroundColor: theme.accent,
                opacity: !canSend ? 0.35 : pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.sendLabel, { color: theme.onAccent }]}>
              Send
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  notice: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  noticeText: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  noticeBody: {
    fontSize: 11,
    lineHeight: 16,
  },
  noticeButton: {
    minHeight: 38,
    paddingHorizontal: 14,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 14,
  },
  empty: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  bubble: {
    marginBottom: 10,
  },
  userBubbleWrap: {
    alignItems: 'flex-end',
  },
  systemBubbleWrap: {
    alignItems: 'flex-start',
  },
  bubbleBody: {
    borderRadius: 18,
    borderWidth: 1,
    maxWidth: '88%',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  role: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 9,
    marginTop: 5,
  },
  composer: {
    alignItems: 'flex-end',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    padding: 8,
    paddingLeft: 14,
  },
  input: {
    flex: 1,
    fontSize: 15,
    maxHeight: 110,
    minHeight: 38,
    paddingTop: 8,
  },
  send: {
    alignItems: 'center',
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: 16,
  },
  sendLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
