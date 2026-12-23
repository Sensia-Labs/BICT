import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Icon, IconName } from '../../components/ui';
import { useStore } from '../../services/store';
import { useTheme } from '../../theme';

export default function TabLayout() {
  const t = useTheme();
  const open = useStore().alerts.filter((a) => !a.acknowledgedAt).length;
  const icon = (name: IconName) => ({ focused }: { focused: boolean }) => (
    <View style={{ paddingHorizontal: 16, paddingVertical: 4, borderRadius: 999, backgroundColor: focused ? t.accentSoft : 'transparent' }}>
      <Icon name={name} size={22} color={focused ? t.accent : t.textSecondary} />
    </View>
  );
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: t.accent, tabBarInactiveTintColor: t.textSecondary,
      tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border, height: 76, paddingTop: 8 },
      tabBarLabelStyle: { fontSize: 13, fontWeight: '500' },
      tabBarLabelPosition: 'below-icon',
      tabBarBadgeStyle: { backgroundColor: t.danger, fontSize: 11 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: icon('grid-outline') }} />
      <Tabs.Screen name="alerts" options={{ title: 'Alerts', tabBarIcon: icon('notifications-outline'), tabBarBadge: open || undefined }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('pulse-outline') }} />
      <Tabs.Screen name="map" options={{ title: 'Location', tabBarIcon: icon('location-outline') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('options-outline') }} />
    </Tabs>
  );
}
