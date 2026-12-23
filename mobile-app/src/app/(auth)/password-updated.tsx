import { router } from 'expo-router';
import { AuthShell, FormMessage } from '../../components/AuthShell';
import { Button } from '../../components/ui';

export default function PasswordUpdated() {
  return (
    <AuthShell kicker="Account recovery" title="Password updated" intro="Sign in again with your new password.">
      <FormMessage tone="ok">Your password was changed successfully.</FormMessage>
      <Button label="Return to sign in" full onPress={() => router.replace('/sign-in')} />
    </AuthShell>
  );
}
