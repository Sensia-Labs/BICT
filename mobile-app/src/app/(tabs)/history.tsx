import { useState } from 'react';
import { View } from 'react-native';
import { LineChart } from '../../components/LineChart';
import { Card, Screen, Segmented, T, fmtTime } from '../../components/ui';
import { useStore } from '../../services/store';
import { PLACEHOLDER_THRESHOLDS as TH } from '../../services/thresholds';
import { EventKind, ZoneId } from '../../services/types';
import { useTheme } from '../../theme';

const RANGES = { '15m': 15 * 60_000, '1h': 60 * 60_000, all: Infinity } as const;
type Range = keyof typeof RANGES;

export default function History() {
  const t = useTheme();
  const { history, events, startedAt } = useStore();
  const [range, setRange] = useState<Range>('1h');
  const since = Date.now() - RANGES[range];
  const h = history.filter((s) => s.t >= since);
  const ev = events.filter((e) => e.t >= since).slice(0, 30);
  const ids: ZoneId[] = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'];
  const dot: Record<EventKind, string> = { alert: t.danger, ack: t.ok, heating: t.accent, sensor: t.warn, signal: t.info };
  return (
    <Screen title="History" kicker={`Transfer started ${fmtTime(startedAt)}`}>
      <Segmented value={range} onChange={setRange} options={[{ key: '15m', label: '15 min' }, { key: '1h', label: '1 h' }, { key: 'all', label: 'Transfer' }]} />
      <T v="caption" color={t.textSecondary}>This prototype keeps about 6 minutes of data in memory.</T>
      <Card>
        <T v="section">Skin temperature per zone</T>
        <LineChart height={190} unit="" band={[TH.skinTempLowC, TH.skinTempHighC]}
          series={ids.map((id) => ({ key: id, color: t.zone[id], values: h.map((s) => s.zones[id]) }))} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {ids.map((id) => (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: t.zone[id] }} />
              <T v="label" color={t.textSecondary}>{id}</T>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <T v="section">Event log</T>
        {ev.length === 0 && <T color={t.textSecondary}>No events yet.</T>}
        {ev.map((e) => (
          <View key={e.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 6, backgroundColor: dot[e.kind] }} />
            <T style={{ flex: 1 }}>{e.text}</T>
            <T v="caption" color={t.textSecondary} style={{ marginTop: 3 }}>{fmtTime(e.t)}</T>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
