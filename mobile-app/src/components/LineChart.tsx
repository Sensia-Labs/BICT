import React, { useState } from 'react';
import { LayoutChangeEvent, Text, View } from 'react-native';
import Svg, { Line, Polyline, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme';

export interface Series { key: string; color: string; values: (number | null)[] }

/** Minimal multi-series line chart. Gaps (null) break the line. */
export function LineChart({ series, height = 160, unit, band }: {
  series: Series[]; height?: number; unit: string; band?: [number, number];
}) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const all = series.flatMap((s) => s.values).filter((v): v is number => v !== null);
  if (!all.length) {
    return <Text style={{ color: t.textSecondary, paddingVertical: 24, textAlign: 'center' }}>No data yet</Text>;
  }
  let lo = Math.min(...all, ...(band ?? [])), hi = Math.max(...all, ...(band ?? []));
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  const pad = { l: 36, r: 8, t: 8, b: 8 };
  const n = Math.max(...series.map((s) => s.values.length));
  const x = (i: number) => pad.l + (i / Math.max(1, n - 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (height - pad.t - pad.b);

  const segments = (vals: (number | null)[]) => {
    const segs: string[] = []; let cur: string[] = [];
    vals.forEach((v, i) => {
      if (v === null) { if (cur.length) segs.push(cur.join(' ')); cur = []; }
      else cur.push(`${x(i)},${y(v)}`);
    });
    if (cur.length) segs.push(cur.join(' '));
    return segs;
  };

  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ height }}>
      {w > 0 && (
        <Svg width={w} height={height}>
          {[lo, (lo + hi) / 2, hi].map((v) => (
            <React.Fragment key={v}>
              <Line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke={t.border} strokeWidth={1} />
              <SvgText x={pad.l - 4} y={y(v) + 4} fontSize={10} fill={t.textSecondary} textAnchor="end">{v.toFixed(1)}</SvgText>
            </React.Fragment>
          ))}
          {band && band.map((v) => (
            <Line key={`b${v}`} x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke={t.warn} strokeDasharray="4 4" strokeWidth={1} />
          ))}
          {series.flatMap((s) => segments(s.values).map((pts, i) => (
            <Polyline key={`${s.key}${i}`} points={pts} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" />
          )))}
        </Svg>
      )}
      <Text style={{ position: 'absolute', bottom: -14, right: 8, fontSize: 10, color: t.textSecondary }}>{unit}</Text>
    </View>
  );
}
