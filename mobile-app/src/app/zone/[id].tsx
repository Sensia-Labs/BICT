import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { AlertCard } from '../../components/AlertCard';
import { LineChart } from '../../components/LineChart';
import { zoneTone } from '../../components/status';
import { Card, Icon, Pill, Screen, StatRow, T, fmtTime } from '../../components/ui';
import { useStore } from '../../services/store';
import { PLACEHOLDER_THRESHOLDS as TH } from '../../services/thresholds';
import { ZoneId } from '../../services/types';
import { useTheme } from '../../theme';

export default function ZoneDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: ZoneId }>();
  const { snapshot, history, alerts } = useStore();
  const z = snapshot?.zones.find((x) => x.id === id);
  if (!z) return <Screen title="Unknown zone" back><T color={t.textSecondary}>This zone does not exist.</T></Screen>;
  const disc = z.sensor === 'disconnected';
  const v = z.skinTempC;
  const range = v === null ? null : v < TH.skinTempLowC ? 'low' : v > TH.skinTempHighC ? 'high' : 'in';
  const zoneAlerts = alerts.filter((a) => a.zone === z.id).slice(0, 5);
  const ago = z.lastMeasuredAt ? Math.round((Date.now() - z.lastMeasuredAt) / 1000) : null;
  const { tone, label } = zoneTone(z);
  return (
    <Screen title={z.name} kicker={`Zone ${z.id}`} back banners={['simulated', 'validation']}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
            <T v="valueXL" color={disc ? t.off : range === 'in' ? t.text : t.danger}>{disc || v === null ? '— —' : v.toFixed(1)}</T>
            {!disc && <T v="section" color={t.textSecondary}>°C</T>}
          </View>
          <View style={{ paddingBottom: 10 }}>
            {disc ? <Pill tone="off" label="Disconnected" />
              : range === 'in' ? <Pill tone="ok" label="In range" /> : <Pill tone="danger" label={range === 'low' ? 'Below range' : 'Above range'} />}
          </View>
        </View>
        {!disc && z.heating === 'on' && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, paddingHorizontal: 12, borderRadius: 12, backgroundColor: t.accentSoft }}>
            <Icon name="flame-outline" size={18} color={t.accent} />
            <T v="label" color={t.accent}>Heating on: module is warming this zone</T>
          </View>
        )}
        {!disc && z.heating !== 'on' && <Pill tone={tone} label={label} />}
        <StatRow label="Sensor" value={disc ? 'Disconnected' : 'Connected'} />
        <StatRow label="Last measurement" value={z.lastMeasuredAt ? `${fmtTime(z.lastMeasuredAt)} (${ago} s ago)` : '—'} />
        <StatRow label="Range (placeholder)" value={`${TH.skinTempLowC} – ${TH.skinTempHighC} °C`} />
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T v="section">Trend · last 6 min</T>
          <Pill tone="off" label="°C" />
        </View>
        <LineChart unit="" height={150} band={[TH.skinTempLowC, TH.skinTempHighC]}
          series={[{ key: z.id, color: t.zone[z.id], values: history.map((h) => h.zones[z.id]) }]} />
        <T v="caption" color={t.textSecondary}>Dashed lines: placeholder thresholds, not clinically validated. Gaps: sensor disconnected.</T>
      </Card>
      <Card>
        <T v="section">Alerts for this zone</T>
        {zoneAlerts.length === 0 ? <T color={t.textSecondary}>None</T> : zoneAlerts.map((a) => <AlertCard key={a.id} a={a} bare />)}
      </Card>
    </Screen>
  );
}
