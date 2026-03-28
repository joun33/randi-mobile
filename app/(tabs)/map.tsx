import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS } from '@/constants/api';
import { useData } from '@/hooks/useData';
import type { Load } from '@/hooks/useData';

const CITY_COORDS: Record<string, [number, number]> = {
  montreal:       [45.5017, -73.5673],
  calgary:        [51.0447, -114.0719],
  toronto:        [43.6532, -79.3832],
  edmonton:       [53.5461, -113.4938],
  'quebec city':  [46.8139, -71.2082],
  winnipeg:       [49.8951, -97.1384],
  'thunder bay':  [48.3809, -89.2477],
  hamilton:       [43.2557, -79.8711],
  ottawa:         [45.4215, -75.6972],
  saskatoon:      [52.1332, -106.6700],
  vancouver:      [49.2827, -123.1207],
  london:         [42.9849, -81.2453],
};

function nearestCity(location: string): [number, number] | null {
  if (!location) return null;
  const lower = location.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (lower.includes(city)) return coords;
  }
  return null;
}

function esc(s: string): string {
  return (s || '—').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function buildMapHtml(loads: Load[]): string {
  const offsets: Record<string, number> = {};
  const markerScripts: string[] = [];

  loads.forEach(load => {
    const coords = nearestCity(load.current_location);
    if (!coords) return;

    const key = `${coords[0]},${coords[1]}`;
    const off = offsets[key] ?? 0;
    offsets[key] = off + 1;

    const lat = coords[0] + off * 0.15;
    const lng = coords[1] + off * 0.15;

    const urgency = load.urgency_level || '';
    const color = urgency === 'critical_waiting' || urgency === 'action_overdue'
      ? '#dc2626'
      : urgency === 'delayed' || urgency === 'escalated'
        ? '#ea580c'
        : '#2563eb';

    markerScripts.push(
      `L.marker([${lat},${lng}],{icon:L.divIcon({` +
      `className:'',` +
      `html:'<div style="display:flex;flex-direction:column;align-items:center;gap:1px">` +
        `<span style="font-size:15px;line-height:1">🚛</span>` +
        `<span style="font-size:10px;font-weight:700;color:${color};background:#fff;` +
        `border-radius:4px;padding:0 3px;line-height:1.4;border:1px solid ${color}">` +
        `${esc(load.reference_number)}</span></div>',` +
      `iconSize:[48,36],iconAnchor:[24,36]})})` +
      `.addTo(map)` +
      `.bindPopup('<b>${esc(load.reference_number)}</b><br>` +
        `${esc(load.origin)} → ${esc(load.destination)}<br>` +
        `📍 ${esc(load.current_location)}<br>` +
        `Status: ${esc(load.status)}');`
    );
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    html,body,#map { width:100%; height:100%; }
    .leaflet-popup-content { font-family:-apple-system,sans-serif; font-size:13px; }
  </style>
</head>
<body>
<div id="map"></div>
<script>
  const map = L.map('map').setView([54.5,-96.0],4);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{
    attribution:'&copy; OpenStreetMap &copy; CartoDB',maxZoom:19
  }).addTo(map);
  ${markerScripts.join('\n  ')}
</script>
</body>
</html>`;
}

export default function MapScreen() {
  const { data, loading } = useData(60000);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const loads = (data?.recent_activity ?? []).filter(l =>
    l.scheduled_pickup ? new Date(l.scheduled_pickup) <= today : true
  );
  const html  = useMemo(() => buildMapHtml(loads), [loads]);

  if (loading && loads.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.blue} />
        <Text style={styles.loadingText}>Loading map…</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <WebView
        source={{ html }}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        renderLoading={() => (
          <View style={styles.center}>
            <ActivityIndicator color={COLORS.blue} />
          </View>
        )}
      />
      <View style={styles.legend}>
        <Text style={styles.legendItem}>🔴 Critical</Text>
        <Text style={styles.legendItem}>🟠 Delayed</Text>
        <Text style={styles.legendItem}>🔵 On Track</Text>
        <Text style={styles.legendCount}>{loads.length} truck{loads.length !== 1 ? 's' : ''}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:      { flex: 1, backgroundColor: COLORS.bg },
  webview:     { flex: 1 },
  center:      { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { color: COLORS.textMuted, fontSize: 14 },
  legend: {
    flexDirection:    'row',
    backgroundColor:  COLORS.surface,
    borderTopWidth:   1,
    borderTopColor:   COLORS.border,
    paddingHorizontal: 16,
    paddingVertical:  8,
    gap:              16,
    alignItems:       'center',
  },
  legendItem:  { fontSize: 11, color: COLORS.textMuted },
  legendCount: { marginLeft: 'auto', fontSize: 11, color: COLORS.blue, fontWeight: '700' },
});
