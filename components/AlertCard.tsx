import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { COLORS, API, SUPABASE_ANON_KEY } from '@/constants/api';
import { Badge, notifVariant } from './Badge';
import type { Notification } from '@/hooks/useData';

interface Props {
  notif: Notification;
  onAcknowledged?: () => void;
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1)  return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24)   return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

async function acknowledge(notifId: string, onDone?: () => void) {
  try {
    await fetch(`${API.ACK_NOTIFICATION}?id=eq.${notifId}`, {
      method:  'PATCH',
      headers: {
        'Content-Type':  'application/json',
        'apikey':        SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer':        'return=minimal',
      },
      body: JSON.stringify({ is_read: true }),
    });
    onDone?.();
  } catch {
    Alert.alert('Error', 'Could not acknowledge notification.');
  }
}

export function AlertCard({ notif, onAcknowledged }: Props) {
  const typeLabel = (notif.notification_type || '').replace(/_/g, ' ');
  const isUnread  = !notif.is_read;

  return (
    <View style={[styles.card, isUnread && styles.cardUnread]}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Badge label={typeLabel} variant={notifVariant(notif.notification_type)} />
          {notif.reference_number ? (
            <Text style={styles.ref}>{notif.reference_number}</Text>
          ) : null}
        </View>
        <Text style={styles.time}>{fmtTime(notif.created_at)}</Text>
      </View>

      {/* Message */}
      <Text style={styles.message}>{notif.message}</Text>

      {/* Action buttons */}
      {isUnread && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.btn, styles.btnBlue]}
            onPress={() => Linking.openURL('tel:')}
          >
            <Text style={styles.btnTextBlue}>📞 Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.btnOrange]}
            onPress={() => {
              const body = encodeURIComponent(
                `Hi, follow-up on load ${notif.reference_number || ''}. Please provide a status update.`
              );
              Linking.openURL(`sms:?body=${body}`);
            }}
          >
            <Text style={styles.btnTextOrange}>📱 SMS</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.btnGreen]}
            onPress={() => acknowledge(notif.id, onAcknowledged)}
          >
            <Text style={styles.btnTextGreen}>✓ Ack</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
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
  cardUnread: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.blue,
  },
  headerRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  ref:        { fontSize: 12, color: COLORS.blue, fontWeight: '600' },
  time:       { fontSize: 11, color: COLORS.textLight },
  message:    { fontSize: 13, color: COLORS.text, lineHeight: 19, marginBottom: 10 },
  actions:    { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  btn: {
    paddingHorizontal: 12,
    paddingVertical:   6,
    borderRadius:      8,
    borderWidth:       1,
  },
  btnBlue:      { borderColor: COLORS.blue,   backgroundColor: COLORS.blueBg   },
  btnOrange:    { borderColor: COLORS.orange,  backgroundColor: COLORS.orangeBg },
  btnGreen:     { borderColor: COLORS.green,   backgroundColor: COLORS.greenBg  },
  btnTextBlue:  { fontSize: 12, color: COLORS.blue,   fontWeight: '600' },
  btnTextOrange:{ fontSize: 12, color: COLORS.orange,  fontWeight: '600' },
  btnTextGreen: { fontSize: 12, color: COLORS.green,   fontWeight: '600' },
});
