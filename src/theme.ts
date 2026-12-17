import { Platform, TextStyle } from 'react-native';
import type { Atividade, Tipo } from './store';
import type { Cena } from './Scene';

/** Paleta viva: fundo neutro e fresco, cor cheia nos cartões, cenários e progresso. */
export const T = {
  bg: '#F3F5F9',
  card: '#FFFFFF',
  line: '#E6EAF1',
  ink: '#1A1A1A',
  sub: '#7C8494',
  faint: '#B6BDC9',
  track: '#EEF1F6',
  coral: '#FF6B4A',
  sun: '#FFC43D',
  mint: '#1FC38A',
  sky: '#2F9BFF',
  violet: '#7B5CFA',
  water: '#2F9BFF',
  waterLight: '#6CC6FF',
};

/** Gradiente do cartão de foco: verde-água quando alto, azul a meio, violeta quando baixo. */
export const focoGrad = (p: number): [string, string] => (p >= 60 ? ['#2AD49A', '#0FA3A3'] : p >= 40 ? ['#5AB0FF', '#3B6CF6'] : ['#A68BFF', '#6A45F0']);

export const TIPO_COR: Record<Tipo, { cor: string; suave: string; noite: [string, string] }> = {
  deep: { cor: '#7B5CFA', suave: '#EEE9FF', noite: ['#15113A', '#3A2A9A'] },
  plan: { cor: '#FF8A1F', suave: '#FFF0DF', noite: ['#2A1406', '#9A4A10'] },
  reuniao: { cor: '#2F9BFF', suave: '#E3F1FF', noite: ['#071B38', '#1A5BB0'] },
  projeto: { cor: '#1FC38A', suave: '#DEF7EC', noite: ['#062A22', '#11815D'] },
};

const web = Platform.OS === 'web';
const f = (w: '500' | '600' | '700' | '800' | '900', native: string): TextStyle => (web ? { fontFamily: 'Nunito, system-ui, sans-serif', fontWeight: w } : { fontFamily: native });
/** Nunito: redonda, simpática, combina com o avatar. */
export const F = {
  r: f('500', 'Nunito_500Medium'),
  m: f('600', 'Nunito_600SemiBold'),
  b: f('700', 'Nunito_700Bold'),
  x: f('800', 'Nunito_800ExtraBold'),
  k: f('900', 'Nunito_900Black'),
};

export const fmt1 = (v: number) => v.toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const fmtMin = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`);

export const ATV_COR: Record<Atividade, { cor: string; suave: string; cena: Cena }> = {
  trabalhar: { cor: '#7B5CFA', suave: '#EEE9FF', cena: 'secretaria' },
  treinar: { cor: '#FF6B4A', suave: '#FFE8E2', cena: 'gym' },
  zen: { cor: '#1FC38A', suave: '#DEF7EC', cena: 'natureza' },
};
