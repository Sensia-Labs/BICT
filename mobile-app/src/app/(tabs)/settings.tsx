import Constants from 'expo-constants';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, IconBox, Note, Pill, Screen, T, Toggle } from '../../components/ui';
import { useAuth } from '../../services/auth';
import { useStore } from '../../services/store';
import { useTheme } from '../../theme';

function Row({ label, sub, right }: { label: string; sub?: string; right: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T>{label}</T>
        {sub && <T v="caption" color={t.textSecondary}>{sub}</T>}
      </View>
      {right}
    </View>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <>
      <T v="overline" color={t.textSecondary} style={{ marginTop: 4 }}>{title}</T>
      <Card style={{ gap: 0, paddingVertical: 4 }}>{children}</Card>
    </>
  );
}

export default function Settings() {
  const t = useTheme();
  const { settings, setGpsEnabled, simulated } = useStore();
  const { session, signOut } = useAuth();
  // Notification preferences are UI-only until notifications are implemented.
  const [notif, setNotif] = useState({ priority: true, warning: true, info: false });
  return (
    <Screen title="Settings">
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconBox name="person-outline" color={t.accent} bg={t.accentSoft} size={44} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="bodyStrong">{session?.email ?? 'Not signed in'}</T>
            <T v="caption" color={t.textSecondary}>Role: medical staff · rights to be defined</T>
          </View>
        </View>
      </Card>
      <Group title="Location">
        <Row label="Share GPS position" sub="Only during the transfer" right={<Toggle value={settings.gpsEnabled} onChange={setGpsEnabled} />} />
        <Row label="Position source" sub="Module, phone or hybrid" right={<T v="bodyStrong" color={t.textSecondary}>Module</T>} />
      </Group>
      <Group title="Notifications">
        <Row label="Priority alerts" sub="Sound and vibration" right={<Toggle value={notif.priority} onChange={(v) => setNotif({ ...notif, priority: v })} />} />
        <Row label="Warnings" right={<Toggle value={notif.warning} onChange={(v) => setNotif({ ...notif, warning: v })} />} />
        <Row label="Information" right={<Toggle value={notif.info} onChange={(v) => setNotif({ ...notif, info: v })} />} />
      </Group>
      <Group title="Display">
        <Row label="Theme" right={<T v="bodyStrong" color={t.textSecondary}>System</T>} />
        <Row label="Temperature unit" right={<T v="bodyStrong" color={t.textSecondary}>°C</T>} />
      </Group>
      <Group title="About">
        <Row label="Data source" right={<Pill tone="info" label={simulated ? 'Simulator' : 'Huawei Cloud'} />} />
        <Row label="App version" right={<T v="bodyStrong" color={t.textSecondary}>{Constants.expoConfig?.version ?? '—'}</T>} />
      </Group>
      <Button label="Sign out" variant="secondary" full onPress={signOut} />
      <Note>B-ICT is a prototype, not an approved medical device. It does not replace medical staff, the transport incubator or approved monitors.</Note>
    </Screen>
  );
}
