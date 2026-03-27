import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '@/constants/api';
import { Badge, statusVariant, urgencyVariant, priorityVariant } from './Badge';
import type { Load } from '@/hooks/useData';

function fmtHours(h: number | null): string {
  if (h == null) return '—';
  const abs = Math.abs(Math.round(h));
  const over = h < 0 ? ' overdue' : '';
  if (abs < 24) return `${abs}h${over}`;
  return `${Math.floor(abs / 24)}d ${abs % 24}h${over}`;
}

interface Props { load: Load; }

export function LoadCard({ load }: Props) {
  const router = useRouter();
  const urgencyLabel = (load.urgency_level || '').replace(/_/g, ' ');

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({ pathname: '/load/[id]', params: { id: load.id, ref: load.reference_number } })}
      activeOpacity={0.75}
    >
      {/* Header row */}
      <View style={styles.headerRow}>
        <Text style={styles.ref}>{load.reference_number}</Text>
        <Badge label={urgencyLabel} variant={urgencyVariant(load.urgency_level)} />
      </View>

      {/* Route */}
      <Text style={styles.route}>
        {load.origin || '—'} → {load.destination || '—'}
      </Text>

      {/* Location */}
      <Text style={styles.location}>📍 {load.current_location || '—'}</Text>

      {/* Meta row */}
      <View style={styles.metaRow}>
        <Badge label={load.status || '—'} variant={statusVariant(load.status)} />
        <Badge label={load.priority || '—'} variant={priorityVariant(load.priority)} />
        <Text style={styles.eta}>ETA {fmtHours(load.hours_until_delivery)}</Text>
      </View>

      {/* Dispatcher */}
      <Text style={styles.dispatcher}>
        👤 {load.dispatcher_name || load.dispatcher || '—'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius:    10,
    borderWidth:     1,
    borderColor:     COLORS.border,
    padding:         14,
    marginBottom:    10,
  },
  headerRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  ref:        { fontSize: 16, fontWeight: '700', color: COLORS.blue },
  route:      { fontSize: 13, color: COLORS.text, marginBottom: 4 },
  location:   { fontSize: 12, color: COLORS.textMuted, marginBottom: 8 },
  metaRow:    { flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' },
  eta:        { fontSize: 12, color: COLORS.textMuted, marginLeft: 4 },
  dispatcher: { fontSize: 12, color: COLORS.textMuted },
});
