/**
 * Persistência local (local-first): todos os dados ficam no dispositivo, em AsyncStorage.
 * Nenhum servidor externo. É o único ficheiro que fala com o AsyncStorage.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WidgetSnapshot } from './screenTimeMock';

export const STORAGE_KEY = '@haven/v3'; // nome mantido para não perder dados de quem já testa
export const WIDGET_KEY = '@haven/widget';

/** Lê o estado guardado (ou null). Nunca lança erro: dados corrompidos = começar do zero. */
export async function carregar<T>(): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function guardar<T>(estado: T) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch {
    /* sem espaço ou armazenamento bloqueado: a app continua a funcionar em memória */
  }
}

/** Resumo para widgets (no futuro, partilhado via App Group / SharedPreferences). */
export async function guardarSnapshot(s: WidgetSnapshot) {
  try {
    await AsyncStorage.setItem(WIDGET_KEY, JSON.stringify(s));
  } catch {}
}

export async function lerSnapshot(): Promise<WidgetSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(WIDGET_KEY);
    return raw ? (JSON.parse(raw) as WidgetSnapshot) : null;
  } catch {
    return null;
  }
}
