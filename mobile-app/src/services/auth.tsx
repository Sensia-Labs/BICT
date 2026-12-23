import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

/**
 * DEMO AUTHENTICATION ONLY. There is no backend yet: accounts, password reset
 * e-mails and roles will come from Huawei Cloud. The demo accepts any valid
 * e-mail with a password of 8+ characters, so the screens can be exercised.
 */
export const AUTH_IS_DEMO = true;
const KEY = 'bict.session';

export interface Session { email: string; role: 'medical-staff' }

interface Auth {
  ready: boolean;
  session: Session | null;
  signIn(email: string, password: string): Promise<{ ok: boolean }>;
  signOut(): void;
  requestReset(email: string): Promise<void>;
  setNewPassword(password: string): Promise<{ ok: boolean; error?: string }>;
}

const Ctx = createContext<Auth | null>(null);
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setSession(JSON.parse(v))).catch(() => {}).finally(() => setReady(true));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await new Promise((r) => setTimeout(r, 400));
    if (!isEmail(email) || password.length < 8) return { ok: false };
    const s: Session = { email: email.trim(), role: 'medical-staff' };
    setSession(s);
    AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
    return { ok: true };
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);

  const requestReset = useCallback(async () => { await new Promise((r) => setTimeout(r, 400)); }, []);

  const setNewPassword = useCallback(async (password: string) => {
    await new Promise((r) => setTimeout(r, 400));
    if (password.length < 8) return { ok: false, error: 'Use at least 8 characters.' };
    return { ok: true };
  }, []);

  return <Ctx.Provider value={{ ready, session, signIn, signOut, requestReset, setNewPassword }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const a = useContext(Ctx);
  if (!a) throw new Error('useAuth must be used inside AuthProvider');
  return a;
}
