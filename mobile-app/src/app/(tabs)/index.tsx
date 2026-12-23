import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { BodyMap } from '../../components/BodyMap';
import { ZoneGrid } from '../../components/ZoneGrid';
import { Button, Card, Icon, IconBox, Pill, Screen, SectionHead, T, fmtDuration } from '../../components/ui';
import { useStore } from '../../services/store';
import { useTheme } from '../../theme';

export default function Dashboard() {
  const t = useTheme();
  const { snapshot, alerts, stale, startedAt } = useStore();
  if (!snapshot) return <Screen title="Transfer monitor"><T color={t.textSecondary}>Waiting for the device…</T></Screen>;
  const { zones, cardiac, device, gps } = snapshot;
  const open = alerts.filter((a) => !a.acknowledgedAt);
  const priority = open.some((a) => a.priority === 'priority');
  const lastSync = device.lastSyncAt ?? Date.now();
  const sinceSync = Math.round((Date.now() - lastSync) / 1000);
  const zoneAlert = new Set(open.filter((a) => a.priority === 'priority' && a.zone).map((a) => a.zone));

  // Hero colors: priority alert = danger, normal = accent, offline = neutral surface with warning border.
  const heroBg = stale ? t.surface : priority ? t.danger : t.accent;
  const heroFg = stale ? t.text : '#FFFFFF';
  const headline = stale ? `No data for ${sinceSync} s`
    : open.length ? `${open.length} alert${open.length > 1 ? 's' : ''} need${open.length > 1 ? '' : 's'} attention` : 'All zones monitored';

  return (
    <Screen title="Transfer monitor" kicker="B-ICT · Garment #A-014"
      right={<Pill tone={stale ? 'warn' : 'ok'} label={stale ? 'Offline' : 'Live'} />}>
      <View style={{ backgroundColor: heroBg, borderRadius: 22, padding: 16, paddingVertical: 20, gap: 12, borderWidth: stale ? 1.5 : 0, borderColor: t.warn }}>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <T v="overline" color={stale ? t.warn : heroFg}>{stale ? 'Last known state' : device.state}</T>
            <T v="screen" color={heroFg}>{headline}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="time-outline" size={14} color={heroFg} />
              <T v="label" color={heroFg} style={{ flex: 1 }}>
                {stale ? 'Local protections keep running on the module' : `Transfer ${fmtDuration(Date.now() - startedAt)} · synced ${sinceSync} s ago`}
              </T>
            </View>
          </View>
          <BodyMap zones={zones} color={stale ? t.off : '#FFFFFF'} />
        </View>
        {open.length > 0 && <Button label="Review alerts" variant={stale ? 'secondary' : 'onAccent'} onPress={() => router.push('/alerts')} />}
      </View>

      <SectionHead title="Zones · skin temperature" right={stale ? 'Last known · 5 zones' : `${zones.length} zones`} />
      <ZoneGrid zones={zones} alertZones={zoneAlert as Set<string>} dim={stale} />

      <SectionHead title="Vitals & device" />
      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        <Metric icon="heart-outline" label="Heart rate" onPress={() => router.push('/cardiac')}
          value={cardiac.quality === 'good' && cardiac.bpm !== null ? `${cardiac.bpm} bpm` : '— —'}
          caption={cardiac.quality === 'good' ? 'Signal quality: good' : 'Insufficient signal quality'} />
        <Metric icon="battery-half-outline" label="Battery" value={`${device.batteryPct} %`} caption={device.connection === 'online' ? 'Module online' : 'Module offline'} />
      </View>
      <Card onPress={() => router.push('/map')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconBox name="location-outline" color={t.info} bg={t.infoSoft} size={40} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="bodyStrong">{gps.status === 'active' ? `Position active · ±${gps.accuracyM} m` : `GPS ${gps.status}`}</T>
            {gps.lat !== null && gps.lon !== null &&
              <T v="caption" color={t.textSecondary}>{gps.lat.toFixed(4)}, {gps.lon.toFixed(4)} · {gps.source === 'module' ? 'module GNSS' : 'phone GPS'}</T>}
          </View>
          <Icon name="chevron-forward" color={t.textSecondary} />
        </View>
      </Card>
    </Screen>
  );
}

function Metric({ icon, label, value, caption, onPress }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; value: string; caption: string; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={{ flexGrow: 1, flexBasis: 150 }}>
      <Card style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconBox name={icon} color={t.accent} bg={t.accentSoft} size={30} />
          <T v="overline" color={t.textSecondary}>{label}</T>
        </View>
        <T v="value">{value}</T>
        <T v="caption" color={t.textSecondary}>{caption}</T>
      </Card>
    </Pressable>
  );
}
