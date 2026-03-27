import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/api';

type Variant = 'blue' | 'red' | 'orange' | 'amber' | 'green' | 'purple' | 'slate';

const VARIANT_STYLES: Record<Variant, { bg: string; text: string }> = {
  blue:   { bg: COLORS.blueBg,   text: COLORS.blue   },
  red:    { bg: COLORS.redBg,    text: COLORS.red     },
  orange: { bg: COLORS.orangeBg, text: COLORS.orange  },
  amber:  { bg: COLORS.amberBg,  text: COLORS.amber   },
  green:  { bg: COLORS.greenBg,  text: COLORS.green   },
  purple: { bg: COLORS.purpleBg, text: COLORS.purple  },
  slate:  { bg: COLORS.slateBg,  text: COLORS.slate   },
};

export function statusVariant(s: string): Variant {
  const m: Record<string, Variant> = {
    'In Transit':'blue','On Route':'blue','Scheduled':'amber',
    'Dispatched':'purple','Loading':'slate','Delivered':'green',
    'Completed':'green','Cancelled':'slate','Open':'slate',
  };
  return m[s] ?? 'slate';
}

export function urgencyVariant(u: string): Variant {
  const m: Record<string, Variant> = {
    critical_waiting:'red', action_overdue:'red',
    delayed:'orange', escalated:'purple',
    needs_attention:'amber', due_soon:'blue', on_track:'green',
  };
  return m[u] ?? 'slate';
}

export function priorityVariant(p: string): Variant {
  const m: Record<string, Variant> = { High:'red', Medium:'amber', Low:'slate' };
  return m[p] ?? 'slate';
}

export function notifVariant(t: string): Variant {
  const m: Record<string, Variant> = {
    emergency:'red', delay_alert:'orange',
    escalation:'purple', reply_received:'green', status_update:'blue',
  };
  return m[t] ?? 'slate';
}

interface Props { label: string; variant?: Variant; }

export function Badge({ label, variant = 'slate' }: Props) {
  const { bg, text } = VARIANT_STYLES[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical:   3,
    borderRadius:      999,
    alignSelf:         'flex-start',
  },
  label: { fontSize: 11, fontWeight: '600' },
});
