import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, RefreshControl,
} from 'react-native';
import { COLORS } from '@/constants/api';
import { useData } from '@/hooks/useData';
import { LoadCard } from '@/components/LoadCard';
import type { Load } from '@/hooks/useData';

type Filter = 'All' | 'Critical' | 'Delayed' | 'In Transit' | 'Delivered';

const FILTERS: Filter[] = ['All', 'Critical', 'Delayed', 'In Transit', 'Delivered'];

const URGENCY_CRITICAL = new Set(['critical_waiting', 'action_overdue']);
const URGENCY_DELAYED  = new Set(['delayed', 'escalated']);

function matchesFilter(load: Load, filter: Filter): boolean {
  if (filter === 'All')        return true;
  if (filter === 'Critical')   return URGENCY_CRITICAL.has(load.urgency_level);
  if (filter === 'Delayed')    return URGENCY_DELAYED.has(load.urgency_level);
  if (filter === 'In Transit') return load.status === 'In Transit' || load.status === 'On Route';
  if (filter === 'Delivered')  return load.status === 'Delivered'  || load.status === 'Completed';
  return true;
}

export default function LoadsScreen() {
  const { data, loading, refresh } = useData(60000);
  const [filter, setFilter]        = useState<Filter>('All');
  const [search, setSearch]        = useState('');

  const loads = data?.recent_activity ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return loads.filter(l => {
      if (!matchesFilter(l, filter)) return false;
      if (!q) return true;
      return (
        l.reference_number.toLowerCase().includes(q) ||
        (l.origin || '').toLowerCase().includes(q) ||
        (l.destination || '').toLowerCase().includes(q) ||
        (l.dispatcher_name || '').toLowerCase().includes(q)
      );
    });
  }, [loads, filter, search]);

  return (
    <View style={styles.screen}>
      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.search}
          placeholder="Search ref, origin, dispatcher…"
          placeholderTextColor={COLORS.textLight}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          autoCapitalize="none"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter chips */}
      <View style={styles.chips}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filter === f && styles.chipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Count */}
      <Text style={styles.count}>
        {filtered.length} load{filtered.length !== 1 ? 's' : ''}
        {filter !== 'All' ? ` · ${filter}` : ''}
      </Text>

      {/* List */}
      {loading && loads.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.blue} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <LoadCard load={item} />}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.blue} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No loads match your filter.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen:        { flex: 1, backgroundColor: COLORS.bg },
  searchRow:     { flexDirection: 'row', alignItems: 'center', margin: 12, marginBottom: 8 },
  search: {
    flex:            1,
    backgroundColor: COLORS.surface,
    borderWidth:     1,
    borderColor:     COLORS.border,
    borderRadius:    10,
    paddingHorizontal: 12,
    paddingVertical:   9,
    fontSize:        13,
    color:           COLORS.text,
  },
  clearBtn:      { position: 'absolute', right: 10, padding: 4 },
  clearText:     { color: COLORS.textMuted, fontSize: 14 },
  chips:         { flexDirection: 'row', paddingHorizontal: 12, gap: 8, marginBottom: 6, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical:   5,
    borderRadius:      999,
    borderWidth:       1,
    borderColor:       COLORS.border,
    backgroundColor:   COLORS.surface,
  },
  chipActive:    { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  chipText:      { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  chipTextActive:{ color: '#fff' },
  count:         { fontSize: 12, color: COLORS.textMuted, paddingHorizontal: 14, marginBottom: 4 },
  list:          { padding: 12, paddingTop: 4, paddingBottom: 32 },
  center:        { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  empty:         { textAlign: 'center', color: COLORS.textMuted, marginTop: 40 },
});
