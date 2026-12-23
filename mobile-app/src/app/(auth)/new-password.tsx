import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthShell, Field, FormMessage } from '../../components/AuthShell';
import { Button, T } from '../../components/ui';
import { useAuth } from '../../services/auth';
import { useTheme } from '../../theme';

export default function NewPassword() {
  const t = useTheme();
  const { setNewPassword } = useAuth();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (pw !== confirm) { setError('The two passwords don’t match.'); return; }
    setBusy(true);
    const r = await setNewPassword(pw);
    setBusy(false);
    if (!r.ok) { setError(r.error ?? 'Could not update the password.'); return; }
    router.replace('/password-updated');
  };
  return (
    <AuthShell kicker="Account recovery" title="Create a new password" intro="Choose a new password for your staff account.">
      {error && <FormMessage tone="danger">{error}</FormMessage>}
      <View style={{ gap: 16 }}>
        <Field label="New password" secure value={pw} onChange={(v) => { setPw(v); setError(null); }} placeholder="Enter a new password" error={!!error} />
        <Field label="Confirm password" secure value={confirm} onChange={(v) => { setConfirm(v); setError(null); }} placeholder="Re-enter password" error={!!error} onSubmit={submit} />
        <T v="caption" color={t.textSecondary}>Use a unique password or one suggested by your password manager.</T>
      </View>
      <View style={{ gap: 8 }}>
        <Button label="Update password" full onPress={submit} loading={busy} />
        <Button label="Back to sign in" variant="secondary" full onPress={() => router.replace('/sign-in')} />
      </View>
    </AuthShell>
  );
}
