import { router } from 'expo-router';
import { View } from 'react-native';
import { AuthShell } from '../../components/AuthShell';
import { Button, T } from '../../components/ui';
import { AUTH_IS_DEMO } from '../../services/auth';
import { useTheme } from '../../theme';

export default function CheckEmail() {
  const t = useTheme();
  return (
    <AuthShell kicker="Account recovery" title="Check your email" intro="If your email is registered, you’ll receive a link to reset your password.">
      <T color={t.textSecondary}>Didn’t get an email? Check your spam folder or try again.</T>
      <View style={{ gap: 8 }}>
        {/* No e-mail is sent in the demo, so this button stands in for the link. */}
        {AUTH_IS_DEMO && <Button label="Open demo reset link" full onPress={() => router.replace('/new-password')} />}
        <Button label="Request another link" variant="secondary" full onPress={() => router.replace('/forgot-password')} />
        <Button label="Back to sign in" variant="secondary" full onPress={() => router.replace('/sign-in')} />
      </View>
    </AuthShell>
  );
}
