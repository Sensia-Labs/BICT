import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { evaluate } from './alerts';
import { SimulatorSource } from './simulator';
import { PLACEHOLDER_THRESHOLDS } from './thresholds';
import { Alert, DataSource, LogEvent, Sample, Snapshot } from './types';

const HISTORY_MAX = 180; // ~6 min at 2 s/sample
const KEY_LAST = 'bict.lastSnapshot';
const KEY_SETTINGS = 'bict.settings';

export interface Settings { gpsEnabled: boolean }

interface Store {
  snapshot: Snapshot | null;
  history: Sample[];
  alerts: Alert[];
  events: LogEvent[];
  /** When this monitoring session (transfer) started. */
  startedAt: number;
  settings: Settings;
  simulated: boolean;
  /** True when no fresh data has arrived recently: last data is shown but marked stale. */
  stale: boolean;
  acknowledge(id: string, by?: string): void;
  setGpsEnabled(v: boolean): void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, source }: { children: React.ReactNode; source?: DataSource }) {
  const src = useMemo(() => source ?? new SimulatorSource(), [source]);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [history, setHistory] = useState<Sample[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [events, setEvents] = useState<LogEvent[]>([]);
  const [startedAt] = useState(Date.now());
  const prev = useRef<Snapshot | null>(null);
  const log = useCallback((kind: LogEvent['kind'], text: string, t = Date.now()) =>
    setEvents((e) => [{ id: `${kind}-${t}-${Math.random()}`, t, kind, text }, ...e].slice(0, 300)), []);
  const [settings, setSettings] = useState<Settings>({ gpsEnabled: true });
  const [lastAt, setLastAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const active = useRef(new Set<string>());

  // Restore last known data and settings (offline display).
  useEffect(() => {
    AsyncStorage.multiGet([KEY_LAST, KEY_SETTINGS]).then(([[, last], [, set]]) => {
      if (last) setSnapshot((cur) => cur ?? JSON.parse(last));
      if (set) {
        const s: Settings = JSON.parse(set);
        setSettings(s);
        src.setGpsEnabled(s.gpsEnabled);
      }
    }).catch(() => {});
  }, [src]);

  useEffect(() => src.start((s) => {
    const t = Date.now();
    setSnapshot(s);
    setLastAt(t);
    setHistory((h) => [...h.slice(-(HISTORY_MAX - 1)), {
      t,
      zones: Object.fromEntries(s.zones.map((z) => [z.id, z.skinTempC])) as Sample['zones'],
      bpm: s.cardiac.quality === 'good' ? s.cardiac.bpm : null,
    }]);
    const found = evaluate(s);
    const keys = new Set(found.map((f) => f.key));
    const fresh = found.filter((f) => !active.current.has(f.key));
    active.current = keys;
    for (const f of fresh) log('alert', `Alert raised · ${f.message}`, t);
    const p = prev.current;
    if (p) {
      const onNow = s.zones.filter((z) => z.heating === 'on').map((z) => z.id).join(', ');
      const onBefore = p.zones.filter((z) => z.heating === 'on').map((z) => z.id).join(', ');
      if (onNow !== onBefore) log('heating', onNow ? `Heating on · ${onNow}` : 'Heating off in all zones', t);
      if (p.cardiac.quality === 'good' && s.cardiac.quality !== 'good') log('signal', 'Heart-rate signal lost', t);
    }
    prev.current = s;
    if (fresh.length) {
      setAlerts((a) => [
        ...fresh.map(({ key, ...f }) => ({ ...f, id: `${key}-${t}`, raisedAt: t, acknowledgedAt: null })),
        ...a,
      ].slice(0, 200));
    }
    AsyncStorage.setItem(KEY_LAST, JSON.stringify(s)).catch(() => {});
  }), [src, log]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const alertsRef = useRef(alerts);
  alertsRef.current = alerts;
  const acknowledge = useCallback((id: string, by?: string) => {
    const target = alertsRef.current.find((x) => x.id === id && !x.acknowledgedAt);
    if (!target) return;
    const at = Date.now();
    log('ack', `Alert acknowledged · ${target.message}`, at);
    setAlerts((a) => a.map((x) => (x.id === id && !x.acknowledgedAt ? { ...x, acknowledgedAt: at, acknowledgedBy: by } : x)));
  }, [log]);

  const setGpsEnabled = useCallback((v: boolean) => {
    src.setGpsEnabled(v);
    setSettings((s) => {
      const n = { ...s, gpsEnabled: v };
      AsyncStorage.setItem(KEY_SETTINGS, JSON.stringify(n)).catch(() => {});
      return n;
    });
  }, [src]);

  const value: Store = {
    snapshot, history, alerts, events, startedAt, settings,
    simulated: src.simulated,
    stale: !lastAt || now - lastAt > PLACEHOLDER_THRESHOLDS.staleAfterMs,
    acknowledge, setGpsEnabled,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
