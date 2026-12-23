import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthShell, Field, FormMessage } from '../../components/AuthShell';
import { Button } from '../../components/ui';
import { isEmail, useAuth } from '../../services/auth';

export default function ForgotPassword() {
  const { requestReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!isEmail(email)) { setError(true); return; }
    setBusy(true); await requestReset(email); setBusy(false);
    router.replace('/check-email');
  };
  return (
    <AuthShell kicker="Account recovery" title="Forgot your password?" intro="Enter your work email to request a password reset link.">
      {error && <FormMessage tone="danger">Enter a valid work email address.</FormMessage>}
      <Field label="Work email" email value={email} onChange={(v) => { setEmail(v); setError(false); }} placeholder="you@example.org" error={error} onSubmit={submit} />
      <View style={{ gap: 8 }}>
        <Button label="Send reset link" full onPress={submit} loading={busy} />
        <Button label="Back to sign in" variant="secondary" full onPress={() => router.replace('/sign-in')} />
      </View>
    </AuthShell>
  );
}
