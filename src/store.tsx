import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Atividade = 'trabalhar' | 'treinar' | 'zen';
export type Tipo = 'deep' | 'plan' | 'reuniao' | 'projeto';
export type ModoDesligar = 'noite' | 'casa';

export const ATIVIDADES: { key: Atividade; nome: string }[] = [
  { key: 'trabalhar', nome: 'Trabalhar' },
  { key: 'treinar', nome: 'Treinar' },
  { key: 'zen', nome: 'Zen' },
];
export const TIPOS: { key: Tipo; nome: string }[] = [
  { key: 'deep', nome: 'Deep work' },
  { key: 'plan', nome: 'Planeamento' },
  { key: 'reuniao', nome: 'Reunião' },
  { key: 'projeto', nome: 'Projeto' },
];

export const META_AGUA = 2000;
export const LIMITE_ECRA = 120; // minutos de telemóvel por dia antes de penalizar o foco
export const STORAGE_KEY = '@haven/v3';

export interface Block { id: string; ts: number; min: number; atividade: Atividade; tipo?: Tipo }
export interface Bio { id: string; ts: number; peso: number; mg: number }
export interface Active { atividade: Atividade; tipo: Tipo; min: number; startedAt: number }
export interface Desligado { modo: ModoDesligar; since: number }

export interface Persisted {
  version: 4;
  nome: string | null;
  day: string;
  waterMl: number;
  screenMin: number;
  offMin: number; // minutos desligado hoje
  blocks: Block[];
  bio: Bio[];
  marked: string[];
  active: Active | null;
  desligar: Desligado | null;
  lastSeen: number; // última vez que a app foi aberta
  prevSeen: number; // abertura anterior (para o "que bom ter-te de volta")
}
export interface State extends Persisted {
  toast: { id: string; text: string } | null;
}

export type Action =
  | { type: 'HYDRATE'; data: Omit<Partial<Persisted>, 'version'> & { version?: number } }
  | { type: 'SET_NOME'; nome: string }
  | { type: 'WATER' }
  | { type: 'SET_SCREEN'; min: number }
  | { type: 'START'; atividade: Atividade; tipo: Tipo; min: number }
  | { type: 'COMPLETE' }
  | { type: 'STOP' }
  | { type: 'DESLIGAR'; modo: ModoDesligar }
  | { type: 'LIGAR' }
  | { type: 'ADD_BIO'; peso: number; mg: number }
  | { type: 'TOGGLE_DAY'; date: string }
  | { type: 'DISMISS_TOAST' };

const uid = () => Math.random().toString(36).slice(2, 10);
export const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const r1 = (v: number) => Math.round(v * 10) / 10;

const fresh = (): Persisted => ({
  version: 4,
  nome: null,
  day: dayStr(),
  waterMl: 0,
  screenMin: 0,
  offMin: 0,
  blocks: [],
  bio: [{ id: uid(), ts: Date.now(), peso: 85, mg: 24 }],
  marked: [],
  active: null,
  desligar: null,
  lastSeen: Date.now(),
  prevSeen: Date.now(),
});

const rollover = <S extends Persisted>(s: S): S => (s.day === dayStr() ? s : { ...s, day: dayStr(), waterMl: 0, screenMin: 0, offMin: 0 });
const mark = <S extends Persisted>(s: S): S => (s.marked.includes(dayStr()) ? s : { ...s, marked: [...s.marked, dayStr()] });
const toast = (s: State, text: string): State => ({ ...s, toast: { id: uid(), text } });
const NOME_ATV: Record<Atividade, string> = { trabalhar: 'trabalho', treinar: 'treino', zen: 'zen' };

function reducer(state: State, a: Action): State {
  const s = a.type === 'HYDRATE' ? state : rollover(state);
  switch (a.type) {
    case 'HYDRATE': {
      const d = a.data;
      if (!d || (d.version !== 3 && d.version !== 4)) return state;
      // v3 → v4: blocos antigos eram todos de trabalho
      const blocks = (d.blocks ?? []).map((b) => ({ ...b, atividade: (b as Block).atividade ?? 'trabalhar' }));
      const merged = rollover({ ...fresh(), ...d, version: 4 as const, blocks, toast: null });
      // regista esta abertura (a anterior fica em prevSeen)
      return { ...merged, prevSeen: d.lastSeen ?? Date.now(), lastSeen: Date.now() };
    }
    case 'SET_NOME':
      return { ...s, nome: a.nome.trim().slice(0, 24) || null };
    case 'WATER': {
      const ml = s.waterMl + 250;
      const n = { ...s, waterMl: ml };
      return ml >= META_AGUA ? mark(n) : n;
    }
    case 'SET_SCREEN':
      return { ...s, screenMin: clamp(a.min, 0, 960) };
    case 'START':
      return { ...s, active: { atividade: a.atividade, tipo: a.tipo, min: a.min, startedAt: Date.now() } };
    case 'COMPLETE': {
      const b = s.active;
      if (!b || Date.now() - b.startedAt < b.min * 60000 - 1500) return s;
      const block: Block = { id: uid(), ts: Date.now(), min: b.min, atividade: b.atividade, tipo: b.atividade === 'trabalhar' ? b.tipo : undefined };
      return toast(mark({ ...s, active: null, blocks: [...s.blocks, block] }), `Bloco concluído · +${b.min}m de ${NOME_ATV[b.atividade]}`);
    }
    case 'STOP':
      return s.active ? toast({ ...s, active: null }, 'Bloco interrompido · não conta para hoje') : s;
    case 'DESLIGAR':
      return { ...s, desligar: { modo: a.modo, since: Date.now() } };
    case 'LIGAR': {
      if (!s.desligar) return s;
      const min = Math.round((Date.now() - s.desligar.since) / 60000);
      return toast({ ...s, desligar: null, offMin: s.offMin + min }, min >= 1 ? `Estiveste ${min} min desligado. Boa!` : 'Modo desligar terminado');
    }
    case 'ADD_BIO':
      return toast({ ...s, bio: [...s.bio, { id: uid(), ts: Date.now(), peso: r1(a.peso), mg: r1(a.mg) }] }, 'Registo guardado');
    case 'TOGGLE_DAY':
      return { ...s, marked: s.marked.includes(a.date) ? s.marked.filter((d) => d !== a.date) : [...s.marked, a.date] };
    case 'DISMISS_TOAST':
      return { ...s, toast: null };
  }
}

/** Foco / saúde mental: base 70 %, sobe com blocos concluídos e tempo desligado, desce com telemóvel acima do limite. */
export function calcFoco(blockMin: number, screenMin: number, offMin: number) {
  return Math.round(clamp(70 + Math.min(30, blockMin * 0.4 + offMin * 0.05) - Math.max(0, screenMin - LIMITE_ECRA) * 0.3, 5, 100));
}

function startOfWeek() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export interface Ctx {
  s: State;
  dispatch: React.Dispatch<Action>;
  ready: boolean;
  workToday: number;
  workWeek: number;
  treinoToday: number;
  zenToday: number;
  foco: number;
  atual: Bio;
  inicio: Bio;
  streak: number;
}
const C = createContext<Ctx | null>(null);

export function Provider({ children }: { children: React.ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, () => ({ ...fresh(), toast: null }));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try {
            dispatch({ type: 'HYDRATE', data: JSON.parse(raw) });
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    const { toast: _t, ...p } = s;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(p)).catch(() => {});
  }, [s, ready]);
  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => dispatch({ type: 'DISMISS_TOAST' }), 2600);
    return () => clearTimeout(t);
  }, [s.toast]);

  const value = useMemo(() => {
    const today = dayStr();
    const week = startOfWeek();
    const hoje = s.blocks.filter((b) => dayStr(new Date(b.ts)) === today);
    const sum = (bs: Block[], a: Atividade) => bs.filter((b) => b.atividade === a).reduce((t, b) => t + b.min, 0);
    const set = new Set(s.marked);
    const d = new Date();
    if (!set.has(dayStr(d))) d.setDate(d.getDate() - 1);
    let streak = 0;
    while (set.has(dayStr(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    const blockMin = hoje.reduce((t, b) => t + b.min, 0);
    return {
      s,
      dispatch,
      ready,
      workToday: sum(hoje, 'trabalhar'),
      workWeek: sum(s.blocks.filter((b) => b.ts >= week), 'trabalhar'),
      treinoToday: sum(hoje, 'treinar'),
      zenToday: sum(hoje, 'zen'),
      foco: calcFoco(blockMin, s.screenMin, s.offMin),
      atual: s.bio[s.bio.length - 1],
      inicio: s.bio[0],
      streak,
    };
  }, [s, ready]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useHaven() {
  const c = useContext(C);
  if (!c) throw new Error('useHaven fora do Provider');
  return c;
}
