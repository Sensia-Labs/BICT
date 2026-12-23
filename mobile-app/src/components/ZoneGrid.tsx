import { useState } from 'react';
import { View } from 'react-native';
import { Zone } from '../services/types';
import { ZoneCard } from './ZoneCard';

const GAP = 12;

/** 2 columns on phones, 3 on tablets / narrow desktop, 5 on wide screens; cards never stretch alone. */
export function ZoneGrid({ zones, alertZones, dim }: { zones: Zone[]; alertZones: Set<string>; dim?: boolean }) {
  const [w, setW] = useState(0);
  const cols = w >= 820 ? 5 : w >= 520 ? 3 : 2;
  const cardW = w ? (w - GAP * (cols - 1)) / cols : undefined;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP, opacity: dim ? 0.6 : 1 }}>
      {cardW !== undefined && zones.map((z) => <ZoneCard key={z.id} z={z} alert={alertZones.has(z.id)} style={{ width: cardW, flexGrow: 0, flexBasis: 'auto', minWidth: 0 }} />)}
    </View>
  );
}
