import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../services/store';
import { THRESHOLDS_CLINICALLY_VALIDATED } from '../services/thresholds';
import { Tone, toneColors, type, useTheme } from '../theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];
export const Icon = ({ name, size = 20, color }: { name: IconName; size?: number; color: string }) =>
  <Ionicons name={name} size={size} color={color} />;

export const T = ({ v = 'body', color, style, children, numberOfLines }:
  { v?: keyof typeof type; color?: string; style?: TextStyle; children: React.ReactNode; numberOfLines?: number }) => {
  const t = useTheme();
  return <Text numberOfLines={numberOfLines} style={[type[v], { color: color ?? t.text }, style]}>{children}</Text>;
};

/** Screen with the in-content header used in the Figma design. */
export function Screen({ title, kicker, back, right, banners = ['simulated'], children }: {
  title: string; kicker?: string; back?: boolean; right?: React.ReactNode;
  banners?: ('simulated' | 'validation')[]; children: React.ReactNode;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { simulated, stale, snapshot } = useStore();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.canvas }}
      contentContainerStyle={[s.screen, { paddingTop: insets.top + 8, paddingBottom: 24 + insets.bottom }]}>
      <View style={s.header}>
        {back && (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()}
            style={[s.back, { backgroundColor: t.surface, borderColor: t.border }]}>
            <Icon name="arrow-back" color={t.text} />
          </Pressable>
        )}
        <View style={{ flex: 1, gap: 2 }}>
          {kicker && <T v="overline" color={t.textSecondary}>{kicker}</T>}
          <T v="screen">{title}</T>
        </View>
        {right}
      </View>
      {stale && snapshot && <Banner kind="offline" message={`Connection lost: showing last data received at ${fmtTime(snapshot.device.lastSyncAt)}`} />}
      {simulated && banners.includes('simulated') && <Banner kind="simulated" message="Simulated data: no garment connected" />}
      {!THRESHOLDS_CLINICALLY_VALIDATED && banners.includes('validation') &&
        <Banner kind="validation" message="Alert thresholds are placeholders, not clinically validated" />}
      {children}
    </ScrollView>
  );
}

export function Banner({ kind, message }: { kind: 'simulated' | 'offline' | 'validation'; message: string }) {
  const t = useTheme();
  const [fg, bg, icon]: [string, string, IconName] = kind === 'simulated' ? [t.info, t.infoSoft, 'pulse']
    : kind === 'offline' ? [t.warn, t.warnSoft, 'cloud-offline-outline'] : [t.textSecondary, t.subtle, 'warning-outline'];
  return (
    <View accessibilityRole="alert" style={[s.banner, { backgroundColor: bg }]}>
      <Icon name={icon} size={16} color={fg} />
      <T v="label" color={fg} style={{ flex: 1 }}>{message}</T>
    </View>
  );
}

export function Card({ children, style, onPress, tone }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void; tone?: string }) {
  const t = useTheme();
  const body = <View style={[s.card, { backgroundColor: t.surface, borderColor: tone ?? t.border, borderWidth: tone ? 1.5 : 1 }, style]}>{children}</View>;
  return onPress
    ? <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>{body}</Pressable>
    : body;
}

export function Pill({ label, tone }: { label: string; tone: Tone }) {
  const t = useTheme();
  const [fg, bg] = toneColors(t, tone);
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <View style={[s.dot, { backgroundColor: fg }]} />
      <T v="label" color={fg}>{label}</T>
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', loading, full, style }: {
  label: string; onPress?: () => void; variant?: 'primary' | 'secondary' | 'onAccent'; loading?: boolean; full?: boolean; style?: ViewStyle;
}) {
  const t = useTheme();
  // Primary = dark fill (Figma: text/primary). Its label uses the surface color so it
  // stays readable in Dark mode, where text/primary is near-white.
  const bg = variant === 'primary' ? t.text : variant === 'onAccent' ? 'rgba(255,255,255,0.92)' : t.subtle;
  const fg = variant === 'primary' ? t.surface : variant === 'onAccent' ? '#1B2230' : t.text;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={loading}
      style={({ pressed }) => [s.button, { backgroundColor: bg, opacity: pressed || loading ? 0.8 : 1, alignSelf: full ? 'stretch' : 'flex-start' }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : <T v="bodyStrong" color={fg}>{label}</T>}
    </Pressable>
  );
}

export function StatRow({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={s.row}>
      <T color={t.textSecondary}>{label}</T>
      <T v="bodyStrong" style={{ textAlign: 'right', flexShrink: 1 }}>{value}</T>
    </View>
  );
}

export function SectionHead({ title, right }: { title: string; right?: string }) {
  const t = useTheme();
  return (
    <View style={[s.row, { paddingTop: 8 }]}>
      <T v="section">{title}</T>
      {right && <T v="label" color={t.textSecondary}>{right}</T>}
    </View>
  );
}

export function IconBox({ name, color, bg, size = 36 }: { name: IconName; color: string; bg: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size * 0.5} color={color} />
    </View>
  );
}

export function Segmented<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={[s.seg, { backgroundColor: t.subtle }]} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(o.key)}
            style={[s.segItem, on && { backgroundColor: t.surface, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }]}>
            <T v="label" color={on ? t.text : t.textSecondary}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const t = useTheme();
  return <Switch value={value} onValueChange={onChange} trackColor={{ true: t.accent, false: t.border }} thumbColor="#FFFFFF" />;
}

export function Note({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={[s.note, { backgroundColor: t.subtle }]}>
      <Icon name="warning-outline" size={16} color={t.textSecondary} />
      <T v="caption" color={t.textSecondary} style={{ flex: 1 }}>{children}</T>
    </View>
  );
}

export const fmtTime = (ms: number | null) =>
  ms ? new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
export const fmtDuration = (ms: number) => {
  const sec = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60].map((n) => String(n).padStart(2, '0')).join(':');
};

const s = StyleSheet.create({
  screen: { paddingHorizontal: 16, gap: 12, width: '100%', maxWidth: 960, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 4 },
  back: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  card: { borderRadius: 18, padding: 16, gap: 10 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10, alignSelf: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 4 },
  seg: { flexDirection: 'row', padding: 4, borderRadius: 12, gap: 4 },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 9 },
  note: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: 12, alignItems: 'flex-start' },
});
