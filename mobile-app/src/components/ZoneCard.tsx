import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Zone } from '../services/types';
import { useTheme } from '../theme';
import { zoneTone } from './status';
import { Pill, T } from './ui';

export function ZoneBadge({ zone, muted }: { zone: Zone['id']; muted?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: muted ? t.off : t.zone[zone], borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
      <T v="overline" color="#FFFFFF">{zone}</T>
    </View>
  );
}

export function ZoneCard({ z, alert, style }: { z: Zone; alert?: boolean; style?: object }) {
  const t = useTheme();
  const disc = z.sensor === 'disconnected';
  const { tone, label } = zoneTone(z);
  return (
    <View style={[{ flexGrow: 1, flexBasis: 150, minWidth: 150 }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${z.id} ${z.name}, ${disc ? 'sensor disconnected' : `${z.skinTempC} degrees, ${label}`}`}
        onPress={() => router.push({ pathname: '/zone/[id]', params: { id: z.id } })}
        style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1, borderRadius: 18, padding: 16, gap: 10, borderWidth: alert ? 1.5 : 1,
          borderStyle: disc ? 'dashed' : 'solid', borderColor: alert ? t.danger : t.border, backgroundColor: disc ? t.subtle : t.surface })}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ZoneBadge zone={z.id} muted={disc} />
          <T v="label" color={t.textSecondary} numberOfLines={1} style={{ flexShrink: 1 }}>{z.name}</T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
          <T v="value" color={disc ? t.off : t.text}>{disc || z.skinTempC === null ? '— —' : z.skinTempC.toFixed(1)}</T>
          {!disc && <T v="bodyStrong" color={t.textSecondary}>°C</T>}
        </View>
        <Pill tone={tone} label={label} />
      </Pressable>
    </View>
  );
}
