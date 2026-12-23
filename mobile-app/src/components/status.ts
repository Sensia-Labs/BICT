import { AlertPriority, Zone } from '../services/types';
import { Tone } from '../theme';

export function zoneTone(z: Zone): { tone: Tone; label: string } {
  if (z.sensor === 'disconnected') return { tone: 'off', label: 'Disconnected' };
  if (z.heating === 'fault') return { tone: 'danger', label: 'Heating fault' };
  return z.heating === 'on' ? { tone: 'accent', label: 'Heating on' } : { tone: 'ok', label: 'Heating off' };
}

export const PRIORITY: Record<AlertPriority, { tone: Tone; label: string }> = {
  priority: { tone: 'danger', label: 'Priority alert' },
  warning: { tone: 'warn', label: 'Warning' },
  info: { tone: 'info', label: 'Information' },
};
