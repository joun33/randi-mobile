import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { COLORS, API } from '@/constants/api';

interface Message {
  id:      string;
  role:    'user' | 'assistant';
  content: string;
}

let msgCounter = 0;
function nextId() { return String(++msgCounter); }

const WELCOME: Message = {
  id:      '0',
  role:    'assistant',
  content: 'Hi! I\'m R.A.N.D.I — your freight broker assistant. Ask me about load statuses, delays, dispatcher performance, or anything about your active freight.',
};

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput]       = useState('');
  const [sending, setSending]   = useState(false);
  const listRef = useRef<FlatList>(null);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput('');

    const userMsg: Message = { id: nextId(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await fetch(API.CHAT, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: text }),
      });
      const json = await res.json();
      const reply = json.response || json.message || json.output || 'No response received.';
      setMessages(prev => [...prev, { id: nextId(), role: 'assistant', content: String(reply) }]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        id:      nextId(),
        role:    'assistant',
        content: `⚠️ Error: ${e.message || 'Could not reach R.A.N.D.I.'}`,
      }]);
    } finally {
      setSending(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [input, sending]);

  const renderItem = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
        {!isUser && <Text style={styles.botLabel}>🤖 R.A.N.D.I</Text>}
        <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextBot]}>
          {item.content}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={m => m.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />

      {/* Typing indicator */}
      {sending && (
        <View style={styles.typingRow}>
          <ActivityIndicator size="small" color={COLORS.blue} />
          <Text style={styles.typingText}>R.A.N.D.I is thinking…</Text>
        </View>
      )}

      {/* Input row */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Ask about loads, delays, dispatchers…"
          placeholderTextColor={COLORS.textLight}
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={send}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || sending) && styles.sendBtnDisabled]}
          onPress={send}
          disabled={!input.trim() || sending}
        >
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen:       { flex: 1, backgroundColor: COLORS.bg },
  list:         { padding: 12, paddingBottom: 8 },
  bubble: {
    maxWidth:     '82%',
    borderRadius: 14,
    padding:      12,
    marginBottom: 8,
  },
  bubbleUser: {
    alignSelf:       'flex-end',
    backgroundColor: COLORS.blue,
    borderBottomRightRadius: 4,
  },
  bubbleBot: {
    alignSelf:       'flex-start',
    backgroundColor: COLORS.surface,
    borderWidth:     1,
    borderColor:     COLORS.border,
    borderBottomLeftRadius: 4,
  },
  botLabel:        { fontSize: 10, color: COLORS.blue, fontWeight: '700', marginBottom: 4 },
  bubbleText:      { fontSize: 14, lineHeight: 20 },
  bubbleTextUser:  { color: '#fff' },
  bubbleTextBot:   { color: COLORS.text },
  typingRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            8,
    paddingHorizontal: 16,
    paddingVertical:   6,
  },
  typingText:      { fontSize: 12, color: COLORS.textMuted, fontStyle: 'italic' },
  inputRow: {
    flexDirection:   'row',
    alignItems:      'flex-end',
    padding:         10,
    gap:             8,
    backgroundColor: COLORS.surface,
    borderTopWidth:  1,
    borderTopColor:  COLORS.border,
  },
  input: {
    flex:            1,
    backgroundColor: COLORS.bg,
    borderWidth:     1,
    borderColor:     COLORS.border,
    borderRadius:    22,
    paddingHorizontal: 14,
    paddingVertical:   9,
    fontSize:        14,
    color:           COLORS.text,
    maxHeight:       100,
  },
  sendBtn: {
    width:           42,
    height:          42,
    borderRadius:    21,
    backgroundColor: COLORS.blue,
    alignItems:      'center',
    justifyContent:  'center',
  },
  sendBtnDisabled: { backgroundColor: COLORS.textLight },
  sendIcon:        { color: '#fff', fontSize: 16 },
});
