import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/api';

interface Props {
  label:   string;
  value:   string | number;
  desc?:   string;
  color?:  string;
}

export function StatCard({ label, value, desc, color = COLORS.text }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value ?? '—'}</Text>
      {desc ? <Text style={styles.desc}>{desc}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex:            1,
    backgroundColor: COLORS.surface,
    borderRadius:    10,
    borderWidth:     1,
    borderColor:     COLORS.border,
    padding:         16,
    margin:          4,
  },
  label: { fontSize: 12, color: COLORS.textMuted, marginBottom: 6 },
  value: { fontSize: 28, fontWeight: '700', marginBottom: 4 },
  desc:  { fontSize: 11, color: COLORS.textLight, lineHeight: 14 },
});
