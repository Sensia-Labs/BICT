import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthShell, Field, FormMessage } from '../../components/AuthShell';
import { Button } from '../../components/ui';
import { useAuth } from '../../services/auth';

export default function SignIn() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true); setError(false);
    const r = await signIn(email, password);
    setBusy(false);
    if (!r.ok) setError(true); // on success the protected-route guard switches to the app
  };
  return (
    <AuthShell kicker="Staff access" title="Sign in" intro="Use your staff account to access the transfer monitor.">
      {error && <FormMessage tone="danger">That email or password didn’t match. Try again or reset your password.</FormMessage>}
      <View style={{ gap: 16 }}>
        <Field label="Work email" email value={email} onChange={setEmail} placeholder="you@example.org" error={error} />
        <Field label="Password" secure value={password} onChange={setPassword} placeholder="Enter password" error={error} onSubmit={submit} />
      </View>
      <View style={{ gap: 8 }}>
        <Button label="Sign in" full onPress={submit} loading={busy} />
        <Button label="Forgot password?" variant="secondary" full onPress={() => router.push('/forgot-password')} />
      </View>
    </AuthShell>
  );
}
