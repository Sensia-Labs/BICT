import { View } from 'react-native';
import { Zone, ZoneId } from '../services/types';

/**
 * Small schematic of where the zones sit (Figma "ZoneMap").
 * Z5's position in the garment is not defined yet, so it is not drawn.
 */
export function BodyMap({ zones, color = '#FFFFFF' }: { zones: Zone[]; color?: string }) {
  const op = (id: ZoneId) => {
    const z = zones.find((x) => x.id === id);
    if (!z || z.sensor === 'disconnected') return 0.3;
    return z.heating === 'on' ? 0.55 : 0.95;
  };
  const part = (x: number, y: number, w: number, h: number, r: number, o: number) =>
    <View style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, backgroundColor: color, opacity: o }} />;
  return (
    <View accessibilityLabel="Zone map" style={{ width: 76, height: 112 }}>
      {part(26, 0, 24, 24, 12, 0.95)}
      {part(20, 28, 36, 40, 12, Math.min(op('Z1'), op('Z2')))}
      {part(2, 30, 14, 34, 7, op('Z3'))}
      {part(60, 30, 14, 34, 7, op('Z3'))}
      {part(20, 72, 15, 40, 7, op('Z4'))}
      {part(41, 72, 15, 40, 7, op('Z4'))}
    </View>
  );
}
