// B-ICT domain model. Mirrors the data the external module will publish
// through Huawei IoTDA (see README, "Huawei IoTDA" step 1).

export type ZoneId = 'Z1' | 'Z2' | 'Z3' | 'Z4' | 'Z5';

export type HeatingState = 'on' | 'off' | 'fault';
export type SensorStatus = 'ok' | 'disconnected';

export interface Zone {
  id: ZoneId;
  name: string;
  /** Local skin temperature in °C, null when the sensor gives no value. */
  skinTempC: number | null;
  heating: HeatingState;
  sensor: SensorStatus;
  lastMeasuredAt: number | null;
}

export type SignalQuality = 'good' | 'poor' | 'none';

export interface Cardiac {
  /** Only meaningful when quality is 'good'. */
  bpm: number | null;
  quality: SignalQuality;
  measuredAt: number | null;
}

export type DeviceState = 'ready' | 'operating' | 'alert' | 'fault';
export type ConnectionStatus = 'online' | 'offline';

export interface Device {
  state: DeviceState;
  batteryPct: number;
  connection: ConnectionStatus;
  lastSyncAt: number | null;
}

export type GpsStatus = 'active' | 'searching' | 'unavailable' | 'disabled';
export type GpsSource = 'module' | 'phone';

export interface Gps {
  status: GpsStatus;
  lat: number | null;
  lon: number | null;
  accuracyM: number | null;
  source: GpsSource | null;
  fixAt: number | null;
}

export type AlertCategory =
  | 'thermal' | 'heating' | 'cardiac' | 'sensor' | 'power' | 'communication' | 'gps';
export type AlertPriority = 'info' | 'warning' | 'priority';
/** Whether the alert comes from a reliable measurement, an uncertain one, or a technical fault. */
export type AlertOrigin = 'reliable' | 'uncertain' | 'technical';

export interface Alert {
  id: string;
  category: AlertCategory;
  priority: AlertPriority;
  origin: AlertOrigin;
  message: string;
  zone?: ZoneId;
  raisedAt: number;
  acknowledgedAt: number | null;
  acknowledgedBy?: string;
}

export type EventKind = 'alert' | 'ack' | 'heating' | 'sensor' | 'signal';
export interface LogEvent { id: string; t: number; kind: EventKind; text: string }

export interface Sample {
  t: number;
  zones: Record<ZoneId, number | null>;
  bpm: number | null;
}

export interface Snapshot {
  zones: Zone[];
  cardiac: Cardiac;
  device: Device;
  gps: Gps;
}

/**
 * Anything that feeds the app: the simulator today, the Huawei Cloud
 * backend later. Screens only ever talk to this interface.
 */
export interface DataSource {
  readonly simulated: boolean;
  start(onSnapshot: (s: Snapshot) => void): () => void;
  setGpsEnabled(enabled: boolean): void;
}
