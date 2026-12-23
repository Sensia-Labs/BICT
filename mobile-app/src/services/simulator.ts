import { DataSource, Snapshot, Zone, ZoneId } from './types';

const ZONE_NAMES: Record<ZoneId, string> = {
  Z1: 'Front trunk',
  Z2: 'Back trunk',
  Z3: 'Upper limbs',
  Z4: 'Lower limbs',
  Z5: 'Other zone',
};

const jitter = (v: number, a: number) => v + (Math.random() * 2 - 1) * a;
const round1 = (v: number) => Math.round(v * 10) / 10;

/** Simulated garment + module. Clearly flagged as simulated everywhere in the UI. */
export class SimulatorSource implements DataSource {
  readonly simulated = true;
  private gpsEnabled = true;
  private tick = 0;
  private temps: Record<ZoneId, number> = { Z1: 36.6, Z2: 36.5, Z3: 36.1, Z4: 35.9, Z5: 36.2 };
  private battery = 87;
  // Start near a Lomé-like position; any coordinates work for the mock.
  private lat = 6.1319;
  private lon = 1.2228;

  setGpsEnabled(enabled: boolean) {
    this.gpsEnabled = enabled;
  }

  start(onSnapshot: (s: Snapshot) => void) {
    const id = setInterval(() => onSnapshot(this.next()), 2000);
    onSnapshot(this.next());
    return () => clearInterval(id);
  }

  private next(): Snapshot {
    this.tick++;
    const now = Date.now();
    const zones: Zone[] = (Object.keys(ZONE_NAMES) as ZoneId[]).map((id) => {
      // Z4's sensor drops out periodically so the "disconnected" state is visible.
      const disconnected = id === 'Z4' && this.tick % 40 >= 30;
      this.temps[id] = Math.min(38, Math.max(34.5, jitter(this.temps[id], 0.08)));
      const t = this.temps[id];
      return {
        id,
        name: ZONE_NAMES[id],
        skinTempC: disconnected ? null : round1(t),
        heating: t < 36.3 ? 'on' : 'off',
        sensor: disconnected ? 'disconnected' : 'ok',
        lastMeasuredAt: disconnected ? null : now,
      };
    });

    const poorSignal = this.tick % 25 >= 21;
    this.battery = Math.max(5, this.battery - 0.05);
    this.lat += 0.0003;
    this.lon += 0.0002;

    return {
      zones,
      cardiac: poorSignal
        ? { bpm: null, quality: 'poor', measuredAt: now }
        : { bpm: Math.round(jitter(145, 6)), quality: 'good', measuredAt: now },
      device: {
        state: 'operating',
        batteryPct: Math.round(this.battery),
        connection: 'online',
        lastSyncAt: now,
      },
      gps: this.gpsEnabled
        ? { status: 'active', lat: this.lat, lon: this.lon, accuracyM: 12, source: 'module', fixAt: now }
        : { status: 'disabled', lat: null, lon: null, accuracyM: null, source: null, fixAt: null },
    };
  }
}
