/**
 * Tempo de ecrã e snapshot para widgets.
 *
 * Hoje o tempo de ecrã é registado à mão na app. Este módulo isola essa fonte atrás de uma
 * interface, para no futuro ligar a APIs nativas sem mexer no resto da app:
 *  - iOS: Screen Time API (FamilyControls + DeviceActivity, precisa da autorização da Apple)
 *  - Android: UsageStatsManager (permissão PACKAGE_USAGE_STATS)
 */
import { Platform } from 'react-native';

export interface ScreenTimeProvider {
  /** Há uma fonte automática neste dispositivo? */
  isAvailable(): boolean;
  /** Pede autorização ao sistema (no mock devolve sempre false). */
  requestPermission(): Promise<boolean>;
  /** Minutos de ecrã de hoje, ou null se não houver leitura automática. */
  getTodayMinutes(): Promise<number | null>;
}

/** Implementação atual: sem leitura automática; a app usa o valor registado à mão. */
export const screenTimeMock: ScreenTimeProvider = {
  isAvailable: () => false,
  requestPermission: async () => false,
  getTodayMinutes: async () => null,
};

/** Ponto único de acesso: troca-se aqui pela implementação nativa (iOS/Android). */
export function getScreenTimeProvider(): ScreenTimeProvider {
  if (Platform.OS === 'ios' || Platform.OS === 'android') return screenTimeMock; // TODO: módulo nativo
  return screenTimeMock;
}

export type EstadoAvatar = 'feliz' | 'neutro' | 'cansado' | 'foco' | 'dormir';

/** Resumo mínimo para um widget de ecrã inicial (iOS WidgetKit / Android Glance). */
export interface WidgetSnapshot {
  estadoAvatar: EstadoAvatar;
  saudeMentalPct: number;
  aguaMl: number;
  minutosFocoHoje: number;
  nome: string | null;
  diaConcluido: boolean;
  atualizadoEm: string; // ISO
}

export interface SnapshotInput {
  nome: string | null;
  saudeMentalPct: number;
  aguaMl: number;
  minutosFocoHoje: number;
  diaConcluido: boolean;
  emFoco: boolean;
  aDescansar: boolean;
}

export function getWidgetSnapshot(i: SnapshotInput, agora = new Date()): WidgetSnapshot {
  const estadoAvatar: EstadoAvatar = i.diaConcluido || i.aDescansar ? 'dormir' : i.emFoco ? 'foco' : i.saudeMentalPct >= 75 ? 'feliz' : i.saudeMentalPct >= 50 ? 'neutro' : 'cansado';
  return { estadoAvatar, saudeMentalPct: i.saudeMentalPct, aguaMl: i.aguaMl, minutosFocoHoje: i.minutosFocoHoje, nome: i.nome, diaConcluido: i.diaConcluido, atualizadoEm: agora.toISOString() };
}
