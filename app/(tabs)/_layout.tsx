import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { COLORS } from '@/constants/api';
import { useData } from '@/hooks/useData';

function TabIcon({ emoji, size = 22 }: { emoji: string; size?: number }) {
  return <Text style={{ fontSize: size }}>{emoji}</Text>;
}

export default function TabLayout() {
  const { data } = useData(60000);
  const unreadCount = data?.unread_notifications?.filter(n => !n.is_read).length ?? 0;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:   COLORS.blue,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor:  COLORS.border,
          paddingBottom:   4,
          height:          60,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle:      { backgroundColor: COLORS.surface },
        headerTitleStyle: { fontWeight: '700', color: COLORS.text },
        headerTintColor:  COLORS.blue,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title:          'Dashboard',
          tabBarIcon: () => <TabIcon emoji="📊" />,
          headerTitle:    'R.A.N.D.I',
        }}
      />
      <Tabs.Screen
        name="loads"
        options={{
          title:       'Loads',
          tabBarIcon: () => <TabIcon emoji="🚛" />,
          headerTitle: 'Active Loads',
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title:       'Alerts',
          tabBarIcon: () => <TabIcon emoji="🔔" />,
          headerTitle: 'Alerts',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title:       'Map',
          tabBarIcon: () => <TabIcon emoji="🗺️" />,
          headerTitle: 'Live Map',
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title:       'R.A.N.D.I',
          tabBarIcon: () => <TabIcon emoji="🤖" />,
          headerTitle: 'R.A.N.D.I Assistant',
        }}
      />
    </Tabs>
  );
}
