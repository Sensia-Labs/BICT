import { View } from 'react-native';
import { LineChart } from '../components/LineChart';
import { Card, IconBox, Note, Pill, Screen, StatRow, T, fmtTime } from '../components/ui';
import { useStore } from '../services/store';
import { useTheme } from '../theme';

export default function Cardiac() {
  const t = useTheme();
  const { snapshot, history } = useStore();
  const c = snapshot?.cardiac;
  const usable = c?.quality === 'good' && c.bpm !== null;
  const level = c?.quality === 'good' ? 3 : c?.quality === 'poor' ? 1 : 0;
  const color = level === 3 ? t.ok : level === 1 ? t.warn : t.off;
  return (
    <Screen title="Heart rate" kicker="Estimated · PPG" back>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconBox name="heart-outline" color={t.accent} bg={t.accentSoft} size={52} />
          {usable ? (
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <T v="valueXL">{c!.bpm}</T><T v="section" color={t.textSecondary}>bpm</T>
            </View>
          ) : (
            <T v="section" color={t.warn} style={{ flex: 1 }}>{c?.quality === 'poor' ? 'Insufficient signal quality' : 'Measurement unavailable'}</T>
          )}
        </View>
        <View style={{ gap: 6 }} accessibilityLabel={`Signal quality ${c?.quality ?? 'unknown'}`}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T v="label" color={t.textSecondary}>Signal quality</T>
            <Pill tone={level === 3 ? 'ok' : level === 1 ? 'warn' : 'off'} label={c?.quality === 'good' ? 'Good' : c?.quality === 'poor' ? 'Poor' : 'None'} />
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {[0, 1, 2].map((i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < level ? color : t.border }} />)}
          </View>
        </View>
        <StatRow label="Last measurement" value={fmtTime(c?.measuredAt ?? null)} />
        <Note>A value is shown only when the signal is usable. This is not a medical neonatal monitor.</Note>
      </Card>
      <Card>
        <T v="section">Trend · last 6 min</T>
        <LineChart unit="" height={140} series={[{ key: 'hr', color: t.accent, values: history.map((h) => h.bpm) }]} />
        <T v="caption" color={t.textSecondary}>Gaps = insufficient signal quality, no value shown</T>
      </Card>
    </Screen>
  );
}
