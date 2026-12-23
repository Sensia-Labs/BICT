import { TextStyle, useColorScheme } from 'react-native';

// Mirrors the Figma "Color" variable collection (Light / Dark modes).
const light = {
  canvas: '#F7F5F2', surface: '#FFFFFF', subtle: '#F0EDE8',
  text: '#1B2230', textSecondary: '#5D6779', onAccent: '#FFFFFF', border: '#E6E2DC',
  accent: '#E8735A', accentSoft: '#FCE9E4',
  ok: '#16895D', okSoft: '#E2F4EC', warn: '#B57800', warnSoft: '#FFF3D9',
  danger: '#C8352E', dangerSoft: '#FCE6E4', info: '#2C64CF', infoSoft: '#E5EDFC',
  off: '#8F98A8', offSoft: '#EEF0F3',
  zone: { Z1: '#E8735A', Z2: '#2C64CF', Z3: '#16895D', Z4: '#8A4FCB', Z5: '#B57800' },
};
const dark: typeof light = {
  canvas: '#0F1218', surface: '#191E27', subtle: '#222833',
  text: '#EEF1F5', textSecondary: '#A3ACBB', onAccent: '#FFFFFF', border: '#2B3240',
  accent: '#F08A72', accentSoft: '#3A2620',
  ok: '#3CC48D', okSoft: '#16352A', warn: '#E5A823', warnSoft: '#3A2E12',
  danger: '#F06A62', dangerSoft: '#3D1C1B', info: '#6A9BF0', infoSoft: '#1B2742',
  off: '#677285', offSoft: '#252B36',
  zone: { Z1: '#F08A72', Z2: '#6A9BF0', Z3: '#3CC48D', Z4: '#B286E8', Z5: '#E5A823' },
};
export type Theme = typeof light;
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'off' | 'accent';
export const toneColors = (t: Theme, tone: Tone): [string, string] =>
  ({ ok: [t.ok, t.okSoft], warn: [t.warn, t.warnSoft], danger: [t.danger, t.dangerSoft],
     info: [t.info, t.infoSoft], off: [t.off, t.offSoft], accent: [t.accent, t.accentSoft] } as const)[tone] as [string, string];

// Mirrors the Figma text styles. The font family is left to the platform for now
// (Figma uses Inter; see the step 3 review).
export const type: Record<string, TextStyle> = {
  valueXL: { fontSize: 44, lineHeight: 52, fontWeight: '700', letterSpacing: -0.9 },
  value: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.3 },
  screen: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.24 },
  section: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.66, textTransform: 'uppercase' },
  caption: { fontSize: 12, lineHeight: 16 },
};
