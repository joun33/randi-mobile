import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { COLORS } from '@/constants/api';
import { useData } from '@/hooks/useData';
import { AlertCard } from '@/components/AlertCard';

type Filter = 'Unread' | 'All';

export default function AlertsScreen() {
  const { data, loading, refresh } = useData(30000); // faster refresh for alerts
  const [filter, setFilter]        = useState<Filter>('Unread');

  const allNotifs = data?.unread_notifications ?? [];
  const shown = filter === 'Unread'
    ? allNotifs.filter(n => !n.is_read)
    : allNotifs;

  const unreadCount = allNotifs.filter(n => !n.is_read).length;

  return (
    <View style={styles.screen}>
      {/* Toggle */}
      <View style={styles.toggle}>
        {(['Unread', 'All'] as Filter[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.toggleBtn, filter === f && styles.toggleBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.toggleText, filter === f && styles.toggleTextActive]}>
              {f}{f === 'Unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && allNotifs.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.blue} />
        </View>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <AlertCard notif={item} onAcknowledged={refresh} />
          )}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.blue} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>✅</Text>
              <Text style={styles.emptyText}>
                {filter === 'Unread' ? 'All caught up! No unread alerts.' : 'No alerts yet.'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen:          { flex: 1, backgroundColor: COLORS.bg },
  toggle: {
    flexDirection:  'row',
    margin:         12,
    backgroundColor: COLORS.surface,
    borderRadius:   10,
    borderWidth:    1,
    borderColor:    COLORS.border,
    overflow:       'hidden',
  },
  toggleBtn:       { flex: 1, paddingVertical: 10, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: COLORS.blue },
  toggleText:      { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  toggleTextActive:{ color: '#fff' },
  list:            { padding: 12, paddingTop: 4, paddingBottom: 32 },
  center:          { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyBox:        { alignItems: 'center', marginTop: 60, gap: 10 },
  emptyEmoji:      { fontSize: 40 },
  emptyText:       { color: COLORS.textMuted, fontSize: 14, textAlign: 'center' },
});
