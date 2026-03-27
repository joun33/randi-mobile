import React, { useEffect, useState } from 'react';
import {
  ScrollView, View, Text, StyleSheet, TouchableOpacity,
  Linking, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { COLORS } from '@/constants/api';
import { useData } from '@/hooks/useData';
import { Badge, statusVariant, urgencyVariant, priorityVariant } from '@/components/Badge';
import type { Load } from '@/hooks/useData';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '—'}</Text>
    </View>
  );
}

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function fmtHours(h: number | null): string {
  if (h == null) return '—';
  const abs  = Math.abs(Math.round(h));
  const over = h < 0 ? ' overdue' : '';
  if (abs < 24) return `${abs}h${over}`;
  return `${Math.floor(abs / 24)}d ${abs % 24}h${over}`;
}

export default function LoadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading, refresh } = useData(0); // no auto-refresh; user can pull
  const [load, setLoad] = useState<Load | null>(null);

  useEffect(() => {
    if (data?.recent_activity) {
      const found = data.recent_activity.find(l => l.id === id);
      if (found) setLoad(found);
    }
  }, [data, id]);

  // Fetch once on mount if no data yet
  useEffect(() => {
    refresh();
  }, []);

  if (loading && !load) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.blue} />
      </View>
    );
  }

  if (!load) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Load not found.</Text>
        <Text style={styles.notFoundSub}>It may have been archived or the ID is invalid.</Text>
      </View>
    );
  }

  const urgencyLabel = (load.urgency_level || '').replace(/_/g, ' ');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>

      {/* Hero card */}
      <View style={styles.heroCard}>
        <Text style={styles.heroRef}>{load.reference_number}</Text>
        <View style={styles.heroRow}>
          <Badge label={urgencyLabel}    variant={urgencyVariant(load.urgency_level)} />
          <Badge label={load.status}     variant={statusVariant(load.status)} />
          <Badge label={load.priority}   variant={priorityVariant(load.priority)} />
        </View>
        <Text style={styles.heroRoute}>
          {load.origin || '—'} → {load.destination || '—'}
        </Text>
        <Text style={styles.heroLocation}>📍 {load.current_location || '—'}</Text>
        <Text style={styles.heroEta}>ETA: {fmtHours(load.hours_until_delivery)}</Text>
      </View>

      {/* Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Schedule</Text>
        <Row label="Pickup"   value={fmtDate(load.scheduled_pickup)} />
        <Row label="Delivery" value={fmtDate(load.scheduled_delivery)} />
        <Row label="Updated"  value={fmtDate(load.updated_at)} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dispatcher</Text>
        <Row label="Name"      value={load.dispatcher_name || load.dispatcher || '—'} />
        <Row label="Follow-ups" value={String(load.followup_count ?? 0)} />
      </View>

      {/* Quick actions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>

          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBlue]}
            onPress={() => Linking.openURL('tel:')}
          >
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={[styles.actionLabel, { color: COLORS.blue }]}>Call Dispatcher</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.actionOrange]}
            onPress={() => {
              const body = encodeURIComponent(
                `Hi, following up on load ${load.reference_number}. Could you provide a status update? Thank you.`
              );
              Linking.openURL(`sms:?body=${body}`);
            }}
          >
            <Text style={styles.actionIcon}>📱</Text>
            <Text style={[styles.actionLabel, { color: COLORS.orange }]}>SMS Dispatcher</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.actionGreen]}
            onPress={() => {
              const subj = encodeURIComponent(`Follow-up: Load ${load.reference_number}`);
              const body = encodeURIComponent(
                `Hi,\n\nWe have not received a status update for load ${load.reference_number}.\n` +
                `Could you please provide an update at your earliest convenience?\n\nThank you.`
              );
              Linking.openURL(`mailto:?subject=${subj}&body=${body}`);
            }}
          >
            <Text style={styles.actionIcon}>📧</Text>
            <Text style={[styles.actionLabel, { color: COLORS.green }]}>Send Email</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.actionPurple]}
            onPress={() => {
              const body = encodeURIComponent(
                `Your shipment ${load.reference_number} is en route. We will keep you updated on delivery progress.`
              );
              Linking.openURL(`sms:?body=${body}`);
            }}
          >
            <Text style={styles.actionIcon}>📲</Text>
            <Text style={[styles.actionLabel, { color: COLORS.purple }]}>SMS Client Update</Text>
          </TouchableOpacity>

        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:       { flex: 1, backgroundColor: COLORS.bg },
  content:      { padding: 12, paddingBottom: 32 },
  center:       { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  notFound:     { fontSize: 18, fontWeight: '700', color: COLORS.text },
  notFoundSub:  { color: COLORS.textMuted, fontSize: 13, textAlign: 'center', paddingHorizontal: 24 },

  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius:    12,
    borderWidth:     1,
    borderColor:     COLORS.border,
    padding:         18,
    marginBottom:    12,
    gap:             8,
  },
  heroRef:      { fontSize: 22, fontWeight: '800', color: COLORS.blue },
  heroRow:      { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  heroRoute:    { fontSize: 15, color: COLORS.text, fontWeight: '600' },
  heroLocation: { fontSize: 13, color: COLORS.textMuted },
  heroEta:      { fontSize: 13, color: COLORS.amber, fontWeight: '700' },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius:    10,
    borderWidth:     1,
    borderColor:     COLORS.border,
    padding:         14,
    marginBottom:    12,
  },
  cardTitle:    { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },

  row:          { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: COLORS.bg },
  rowLabel:     { fontSize: 13, color: COLORS.textMuted },
  rowValue:     { fontSize: 13, color: COLORS.text, fontWeight: '600', flex: 1, textAlign: 'right' },

  actionsGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: {
    flex:            1,
    minWidth:        '45%',
    flexDirection:   'row',
    alignItems:      'center',
    gap:             6,
    padding:         12,
    borderRadius:    10,
    borderWidth:     1,
  },
  actionBlue:   { borderColor: COLORS.blue,   backgroundColor: COLORS.blueBg   },
  actionOrange: { borderColor: COLORS.orange,  backgroundColor: COLORS.orangeBg },
  actionGreen:  { borderColor: COLORS.green,   backgroundColor: COLORS.greenBg  },
  actionPurple: { borderColor: COLORS.purple,  backgroundColor: COLORS.purpleBg },
  actionIcon:   { fontSize: 18 },
  actionLabel:  { fontSize: 12, fontWeight: '700', flex: 1 },
});
