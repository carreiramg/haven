import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { DiaAtividade, fecharDia, FORCA_INICIAL, focoAtual, LIMITE_ECRA } from './services/habito';
import { getWidgetSnapshot } from './services/screenTimeMock';
import { carregar, guardar, guardarSnapshot } from './services/storage';
import { focusAutomation } from './services/focusAutomation';

export { LIMITE_ECRA };
export type Atividade = 'trabalhar' | 'treinar' | 'zen';
export type Tipo = 'deep' | 'plan' | 'reuniao' | 'projeto';
export type ModoDesligar = 'noite' | 'casa';
/** Fundo do ecrã Hoje: Quarto, Ginásio ou Montanhas */
export type Fundo = 'casa' | 'gym' | 'natureza';
export const FUNDOS: { key: Fundo; nome: string }[] = [
  { key: 'casa', nome: 'Quarto' },
  { key: 'gym', nome: 'Ginásio' },
  { key: 'natureza', nome: 'Montanhas' },
];
export const FUNDO_DA_ATIVIDADE: Record<'trabalhar' | 'treinar' | 'zen', Fundo> = { trabalhar: 'casa', treinar: 'gym', zen: 'natureza' };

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

export interface Block { id: string; ts: number; min: number; atividade: Atividade; tipo?: Tipo }
export interface Bio { id: string; ts: number; peso: number; mg: number }
/** min null = bloco livre (conta para cima até o utilizador terminar) */
export interface Active { atividade: Atividade; tipo: Tipo; min: number | null; startedAt: number }
export interface Desligado { modo: ModoDesligar; since: number }
export interface PontoHistorico { day: string; valor: number }

export interface Persisted {
  version: 5;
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
  lastSeen: number;
  prevSeen: number;
  /** força do hábito no início de hoje (0–100), passa de dia para dia */
  forca: number;
  historico: PontoHistorico[];
  /** dia em que o Modo Noite foi ativado */
  noite: string | null;
  /** dia fechado explicitamente ("Concluir o dia") */
  fechado: string | null;
  /** dia reaberto depois de fechado */
  reaberto: string | null;
  fundo: Fundo;
}
export interface State extends Persisted {
  toast: { id: string; text: string } | null;
}

export type Action =
  | { type: 'HYDRATE'; data: Record<string, unknown> & { version?: number } }
  | { type: 'SET_NOME'; nome: string }
  | { type: 'WATER' }
  | { type: 'SET_SCREEN'; min: number }
  | { type: 'START'; atividade: Atividade; tipo: Tipo; min: number | null }
  | { type: 'TERMINAR' }
  | { type: 'SET_FUNDO'; fundo: Fundo }
  | { type: 'RESET' }
  | { type: 'COMPLETE' }
  | { type: 'STOP' }
  | { type: 'DESLIGAR'; modo: ModoDesligar }
  | { type: 'LIGAR' }
  | { type: 'CONCLUIR_DIA' }
  | { type: 'REABRIR_DIA' }
  | { type: 'ADD_BIO'; peso: number; mg: number }
  | { type: 'TOGGLE_DAY'; date: string }
  | { type: 'DISMISS_TOAST' };

const uid = () => Math.random().toString(36).slice(2, 10);
export const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const r1 = (v: number) => Math.round(v * 10) / 10;
const diasEntre = (a: string, b: string) => Math.round((new Date(b + 'T12:00').getTime() - new Date(a + 'T12:00').getTime()) / 864e5);

const fresh = (): Persisted => ({
  version: 5,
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
  forca: FORCA_INICIAL,
  historico: [],
  noite: null,
  fechado: null,
  reaberto: null,
  fundo: 'casa',
});

const blocosDoDia = (s: Persisted, day: string) => s.blocks.filter((b) => dayStr(new Date(b.ts)) === day);
export const atividadeDoDia = (s: Persisted, day = s.day): DiaAtividade => ({ waterMl: s.waterMl, screenMin: s.screenMin, offMin: s.offMin, blocos: blocosDoDia(s, day).length });

/** Novo dia: fecha o anterior na força do hábito (elástico) e limpa os contadores diários. */
function rollover<S extends Persisted>(s: S): S {
  const hoje = dayStr();
  if (s.day === hoje) return s;
  const gap = Math.max(0, diasEntre(s.day, hoje) - 1);
  const forca = fecharDia(s.forca, atividadeDoDia(s, s.day), gap);
  const historico = [...s.historico.filter((h) => h.day !== s.day), { day: s.day, valor: forca }].slice(-120);
  return { ...s, day: hoje, waterMl: 0, screenMin: 0, offMin: 0, forca, historico };
}
const mark = <S extends Persisted>(s: S): S => (s.marked.includes(dayStr()) ? s : { ...s, marked: [...s.marked, dayStr()] });
const toast = (s: State, text: string): State => ({ ...s, toast: { id: uid(), text } });
const NOME_ATV: Record<Atividade, string> = { trabalhar: 'trabalho', treinar: 'treino', zen: 'zen' };

function reducer(state: State, a: Action): State {
  const s = a.type === 'HYDRATE' ? state : rollover(state);
  switch (a.type) {
    case 'HYDRATE': {
      const d = a.data as Partial<Persisted> & { version?: number };
      if (!d || ![3, 4, 5].includes(d.version ?? 0)) return state;
      // migrações: v3 sem atividade nos blocos; v3/v4 sem força do hábito
      const blocks = (d.blocks ?? []).map((b) => ({ ...b, atividade: (b as Block).atividade ?? 'trabalhar' }));
      const merged = rollover({ ...fresh(), ...d, version: 5 as const, blocks, toast: null });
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
      if (!b || b.min == null || Date.now() - b.startedAt < b.min * 60000 - 1500) return s;
      const block: Block = { id: uid(), ts: Date.now(), min: b.min, atividade: b.atividade, tipo: b.atividade === 'trabalhar' ? b.tipo : undefined };
      return toast(mark({ ...s, active: null, blocks: [...s.blocks, block] }), `Bloco concluído · +${b.min}m de ${NOME_ATV[b.atividade]}`);
    }
    case 'TERMINAR': {
      // bloco livre: conta os minutos feitos (pelo menos 1)
      const b = s.active;
      if (!b) return s;
      const min = Math.floor((Date.now() - b.startedAt) / 60000);
      if (min < 1) return toast({ ...s, active: null }, 'Bloco muito curto · não conta para hoje');
      const block: Block = { id: uid(), ts: Date.now(), min, atividade: b.atividade, tipo: b.atividade === 'trabalhar' ? b.tipo : undefined };
      return toast(mark({ ...s, active: null, blocks: [...s.blocks, block] }), `Bloco concluído · +${min}m de ${NOME_ATV[b.atividade]}`);
    }
    case 'SET_FUNDO':
      return { ...s, fundo: a.fundo };
    case 'RESET':
      return { ...fresh(), toast: null };
    case 'STOP':
      return s.active ? toast({ ...s, active: null }, 'Bloco interrompido · não conta para hoje') : s;
    case 'DESLIGAR':
      return { ...s, desligar: { modo: a.modo, since: Date.now() }, noite: a.modo === 'noite' ? s.day : s.noite };
    case 'LIGAR': {
      if (!s.desligar) return s;
      const min = Math.round((Date.now() - s.desligar.since) / 60000);
      return toast({ ...s, desligar: null, offMin: s.offMin + min }, min >= 1 ? `Estiveste ${min} min desligado. Boa!` : 'Modo desligar terminado');
    }
    case 'CONCLUIR_DIA':
      return mark({ ...s, fechado: s.day, reaberto: null });
    case 'REABRIR_DIA':
      return { ...s, fechado: null, reaberto: s.day };
    case 'ADD_BIO':
      return toast({ ...s, bio: [...s.bio, { id: uid(), ts: Date.now(), peso: r1(a.peso), mg: r1(a.mg) }] }, 'Registo guardado');
    case 'TOGGLE_DAY':
      return { ...s, marked: s.marked.includes(a.date) ? s.marked.filter((d) => d !== a.date) : [...s.marked, a.date] };
    case 'DISMISS_TOAST':
      return { ...s, toast: null };
  }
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
  focoMinHoje: number;
  /** % Foco / Saúde mental = força do hábito + o dia de hoje (elástico, nunca volta a zero) */
  foco: number;
  atual: Bio;
  inicio: Bio;
  diasAno: number;
  /** água ≥ 2 L e pelo menos 1 bloco concluído */
  metasHoje: boolean;
  diaConcluido: boolean;
}
const C = createContext<Ctx | null>(null);

export function Provider({ children }: { children: React.ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, () => ({ ...fresh(), toast: null }));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    carregar<Record<string, unknown>>()
      .then((data) => data && dispatch({ type: 'HYDRATE', data }))
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!s.toast) return;
    const t = setTimeout(() => dispatch({ type: 'DISMISS_TOAST' }), 2600);
    return () => clearTimeout(t);
  }, [s.toast]);

  const value = useMemo<Ctx>(() => {
    const today = dayStr();
    const week = startOfWeek();
    const hoje = blocosDoDia(s, today);
    const sum = (bs: Block[], a: Atividade) => bs.filter((b) => b.atividade === a).reduce((t, b) => t + b.min, 0);
    const metasHoje = s.waterMl >= META_AGUA && hoje.length >= 1;
    const diaConcluido = s.fechado === today || (s.noite === today && metasHoje && s.reaberto !== today);
    return {
      s,
      dispatch,
      ready,
      workToday: sum(hoje, 'trabalhar'),
      workWeek: sum(s.blocks.filter((b) => b.ts >= week), 'trabalhar'),
      treinoToday: sum(hoje, 'treinar'),
      zenToday: sum(hoje, 'zen'),
      focoMinHoje: hoje.reduce((t, b) => t + b.min, 0),
      foco: focoAtual(s.forca, atividadeDoDia(s, today)),
      atual: s.bio[s.bio.length - 1],
      inicio: s.bio[0],
      diasAno: s.marked.filter((d) => d.startsWith(String(new Date().getFullYear()))).length,
      metasHoje,
      diaConcluido,
    };
  }, [s, ready]);

  // grava localmente (estado + resumo para widgets) sempre que algo muda
  useEffect(() => {
    if (!ready) return;
    const { toast: _t, ...p } = s;
    guardar(p);
    guardarSnapshot(getWidgetSnapshot({ nome: s.nome, saudeMentalPct: value.foco, aguaMl: s.waterMl, minutosFocoHoje: value.focoMinHoje, diaConcluido: value.diaConcluido, emFoco: !!s.active, aDescansar: s.desligar?.modo === 'noite' }));
    focusAutomation.sincronizar({ casa: s.desligar?.modo === 'casa', descanso: s.desligar?.modo === 'noite', blocoAtivo: !!s.active });
  }, [s, ready, value.foco, value.focoMinHoje, value.diaConcluido]);

  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useHaven() {
  const c = useContext(C);
  if (!c) throw new Error('useHaven fora do Provider');
  return c;
}
