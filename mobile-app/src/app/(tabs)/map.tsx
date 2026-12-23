import { Linking, View } from 'react-native';
import { Button, Card, Icon, Pill, Screen, StatRow, T, fmtTime } from '../../components/ui';
import { useStore } from '../../services/store';
import { useTheme } from '../../theme';

export default function MapScreen() {
  const t = useTheme();
  const { snapshot, settings } = useStore();
  const g = snapshot?.gps;
  const has = g?.lat != null && g.lon != null;
  return (
    <Screen title="Location" kicker="Transfer route"
      right={<Pill tone={g?.status === 'active' ? 'ok' : g?.status === 'searching' ? 'warn' : 'off'} label={`GPS ${g?.status ?? 'unavailable'}`} />}>
      {/* Placeholder until an embedded OpenStreetMap view is added. */}
      <View style={{ height: 220, borderRadius: 18, backgroundColor: t.infoSoft, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Icon name="map-outline" size={36} color={t.info} />
        <T v="label" color={t.info}>{has ? 'Map preview coming soon' : settings.gpsEnabled ? 'Waiting for a position' : 'Location is turned off'}</T>
      </View>
      {has && (
        <Card>
          <StatRow label="Coordinates" value={`${g!.lat!.toFixed(5)}, ${g!.lon!.toFixed(5)}`} />
          <StatRow label="Accuracy" value={g!.accuracyM != null ? `± ${g!.accuracyM} m` : '—'} />
          <StatRow label="Source" value={g!.source === 'module' ? 'External module GNSS' : 'Phone GPS'} />
          <StatRow label="Fix time" value={g!.fixAt ? `${fmtTime(g!.fixAt)} (${Math.round((Date.now() - g!.fixAt) / 1000)} s ago)` : '—'} />
        </Card>
      )}
      {has && <Button label="Open in OpenStreetMap" variant="secondary" full
        onPress={() => Linking.openURL(`https://www.openstreetmap.org/?mlat=${g!.lat}&mlon=${g!.lon}#map=15/${g!.lat}/${g!.lon}`)} />}
      <T v="caption" color={t.textSecondary}>Location is used only for this transfer and can be turned off in Settings.</T>
    </Screen>
  );
}
