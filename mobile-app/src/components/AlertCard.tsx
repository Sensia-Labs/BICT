import { View } from 'react-native';
import { useAuth } from '../services/auth';
import { useStore } from '../services/store';
import { Alert } from '../services/types';
import { toneColors, useTheme } from '../theme';
import { PRIORITY } from './status';
import { Button, Icon, IconBox, Pill, T, fmtTime } from './ui';

const ORIGIN = { reliable: 'Reliable measurement', uncertain: 'Uncertain measurement', technical: 'Technical fault' };
const CAT: Record<Alert['category'], string> = { thermal: 'Thermal', heating: 'Heating', cardiac: 'Cardiac', sensor: 'Sensor', power: 'Power', communication: 'Connection', gps: 'GPS' };

export function AlertCard({ a, bare }: { a: Alert; bare?: boolean }) {
  const t = useTheme();
  const { acknowledge } = useStore();
  const { session } = useAuth();
  const p = PRIORITY[a.priority];
  const [fg, bg] = toneColors(t, p.tone);
  const acked = !!a.acknowledgedAt;
  return (
    <View style={{ flexDirection: 'row', gap: 12, padding: bare ? 0 : 16, borderRadius: 18, opacity: acked ? 0.72 : 1,
      backgroundColor: bare ? 'transparent' : t.surface, borderWidth: bare ? 0 : acked ? 1 : 1.5, borderColor: acked ? t.border : fg }}>
      <IconBox name={a.priority === 'info' ? 'pulse' : 'warning-outline'} color={fg} bg={bg} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Pill tone={p.tone} label={p.label} />
          <Pill tone="off" label={CAT[a.category]} />
        </View>
        <T v="bodyStrong">{a.message}</T>
        <T v="caption" color={t.textSecondary}>{ORIGIN[a.origin]} · {fmtTime(a.raisedAt)}</T>
        {acked ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="checkmark" size={16} color={t.ok} />
            <T v="label" color={t.ok}>Acknowledged {fmtTime(a.acknowledgedAt)}{a.acknowledgedBy ? ` by ${a.acknowledgedBy === session?.email ? 'you' : a.acknowledgedBy}` : ''}</T>
          </View>
        ) : (
          <Button label="Acknowledge" onPress={() => acknowledge(a.id, session?.email)} />
        )}
      </View>
    </View>
  );
}
