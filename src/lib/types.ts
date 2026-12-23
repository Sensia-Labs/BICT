export type ZoneId = "Z1" | "Z2" | "Z3" | "Z4" | "Z5";
export type HeatingState = "on" | "off" | "fault";
export type SensorStatus = "ok" | "disconnected";

export interface Zone {
  id: ZoneId;
  name: string;
  skinTempC: number | null;
  heating: HeatingState;
  sensor: SensorStatus;
}

export type SignalQuality = "good" | "poor" | "none";
export type GpsStatus = "active" | "searching" | "unavailable" | "disabled";

export interface Gps {
  status: GpsStatus;
  lat: number | null;
  lon: number | null;
  accuracyM: number | null;
}

export type AlertPriority = "info" | "warning" | "priority";

export interface Snapshot {
  t: string;
  zones: Zone[];
  bpm: number | null;
  signalQuality: SignalQuality;
  batteryPct: number;
  connection: "online" | "offline";
  deviceState: "ready" | "operating" | "alert" | "fault";
  gps: Gps;
}

export interface AlertRow {
  id: number;
  category: string;
  priority: AlertPriority;
  origin: string;
  message: string;
  zone: string | null;
  raisedAt: string;
  resolvedAt: string | null;
  acknowledgedAt: string | null;
  acknowledgedBy: string | null;
}

export interface LivePayload {
  snapshot: Snapshot | null;
  series: { t: string; bpm: number | null; Z1: number | null; Z2: number | null; Z3: number | null; Z4: number | null; Z5: number | null }[];
  openAlerts: AlertRow[];
  simulated: boolean;
}
