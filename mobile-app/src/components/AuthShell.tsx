import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AUTH_IS_DEMO } from '../services/auth';
import { type, useTheme } from '../theme';
import { Icon, T } from './ui';

/** Layout shared by the sign-in and password-recovery screens (Figma "Access content"). */
export function AuthShell({ kicker, title, intro, children }: { kicker: string; title: string; intro?: string; children: React.ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.canvas }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16, gap: 20, width: '100%', maxWidth: 480, alignSelf: 'center' }}
        keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="heart-outline" size={18} color="#FFFFFF" />
          </View>
          <View>
            <T v="section">B-ICT</T>
            <T v="caption" color={t.textSecondary}>Transfer monitor</T>
          </View>
        </View>
        <View style={{ backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: 20, padding: 24, gap: 20 }}>
          <View style={{ gap: 6 }}>
            <T v="overline" color={t.textSecondary}>{kicker}</T>
            <T v="value">{title}</T>
            {intro && <T color={t.textSecondary}>{intro}</T>}
          </View>
          {children}
        </View>
        <View style={{ flex: 1 }} />
        <View style={{ gap: 4 }}>
          <T v="label" color={t.textSecondary}>Need access? Contact your organization’s administrator.</T>
          <T v="caption" color={t.textSecondary}>
            B-ICT is a prototype, not an approved medical device.{AUTH_IS_DEMO ? ' Demo sign-in: any work e-mail and a password of 8+ characters.' : ''}
          </T>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Field({ label, value, onChange, placeholder, secure, email, error, onSubmit }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
  secure?: boolean; email?: boolean; error?: boolean; onSubmit?: () => void;
}) {
  const t = useTheme();
  const [show, setShow] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  return (
    <View style={{ gap: 8 }}>
      <T v="bodyStrong">{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, borderRadius: 8, borderWidth: focus ? 2 : 1,
        borderColor: error ? t.danger : focus ? t.info : t.off, backgroundColor: t.surface, paddingHorizontal: focus ? 11 : 12 }}>
        <TextInput
          accessibilityLabel={label}
          value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={t.textSecondary}
          secureTextEntry={secure && !show} autoCapitalize="none" autoCorrect={false}
          keyboardType={email ? 'email-address' : 'default'} textContentType={email ? 'username' : secure ? 'password' : 'none'}
          autoComplete={email ? 'email' : secure ? 'password' : 'off'}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} onSubmitEditing={onSubmit}
          style={[type.body, { flex: 1, color: t.text, paddingVertical: 12, outlineStyle: 'none' } as object]} />
        {secure && (
          <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} hitSlop={8}>
            <T v="label" color={t.info}>{show ? 'Hide' : 'Show'}</T>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function FormMessage({ tone, children }: { tone: 'danger' | 'ok'; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: tone === 'danger' ? t.dangerSoft : t.okSoft, borderRadius: 10, padding: 12 }}>
      <T v="bodyStrong" color={tone === 'danger' ? t.danger : t.ok}>{children}</T>
    </View>
  );
}
