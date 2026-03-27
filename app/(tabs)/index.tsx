import React from 'react';
import {
  ScrollView, View, Text, StyleSheet, RefreshControl,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '@/constants/api';
import { useData } from '@/hooks/useData';
import { StatCard } from '@/components/StatCard';
import { LoadCard } from '@/components/LoadCard';
import { AlertCard } from '@/components/AlertCard';

export default function DashboardScreen() {
  const router  = useRouter();
  const { data, loading, error, refresh, lastUpdated } = useData(60000);

  if (loading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.blue} />
        <Text style={styles.loadingText}>Loading R.A.N.D.I…</Text>
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={refresh}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const s        = data?.summary;
  const activity = data?.recent_activity    ?? [];
  const notifs   = data?.unread_notifications ?? [];
  const unread   = notifs.filter(n => !n.is_read);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.blue} />}
    >
      {/* Last updated */}
      {lastUpdated && (
        <Text style={styles.updated}>
          Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      )}

      {/* KPI row 1 */}
      <View style={styles.kpiRow}>
        <StatCard label="Active Loads"  value={s?.active_loads ?? 0} color={COLORS.blue}   />
        <StatCard label="Critical"      value={s?.critical ?? s?.critical_loads ?? 0} color={COLORS.red}    />
      </View>
      <View style={styles.kpiRow}>
        <StatCard label="Delayed"       value={s?.delayed ?? s?.delayed_loads ?? 0}    color={COLORS.orange} />
        <StatCard label="Due 24 h"      value={s?.due_24h ?? s?.delivering_24h ?? 0}   color={COLORS.amber}  />
      </View>
      <View style={styles.kpiRow}>
        <StatCard label="Delivered Today" value={s?.delivered_today ?? 0}              color={COLORS.green}  />
        <StatCard label="Unread Alerts"   value={unread.length}                        color={COLORS.purple} />
      </View>

      {/* Unread alerts preview */}
      {unread.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔔 Alerts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/alerts')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {unread.slice(0, 3).map(n => (
            <AlertCard key={n.id} notif={n} onAcknowledged={refresh} />
          ))}
        </View>
      )}

      {/* Recent activity */}
      {activity.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🚛 Recent Loads</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/loads')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {activity.slice(0, 5).map(l => (
            <LoadCard key={l.id} load={l} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:       { flex: 1, backgroundColor: COLORS.bg },
  content:      { padding: 12, paddingBottom: 32 },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.bg, gap: 12 },
  loadingText:  { color: COLORS.textMuted, fontSize: 14 },
  errorEmoji:   { fontSize: 36 },
  errorText:    { color: COLORS.red, textAlign: 'center', paddingHorizontal: 24 },
  retryBtn:     { backgroundColor: COLORS.blue, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  retryText:    { color: '#fff', fontWeight: '700' },
  updated:      { fontSize: 11, color: COLORS.textLight, textAlign: 'right', marginBottom: 8 },
  kpiRow:       { flexDirection: 'row', marginBottom: 0 },
  section:      { marginTop: 20 },
  sectionHeader:{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  seeAll:       { fontSize: 13, color: COLORS.blue, fontWeight: '600' },
});
