/**
 * Automação de bloqueio: liga os modos da HAVEN (Casa, Descanso, bloco ativo) ao sistema.
 *
 * Hoje é só a interface (sem efeito no telemóvel). Numa Development Build nativa,
 * cada plataforma implementa estes métodos:
 *  - Android: ACCESS_NOTIFICATION_POLICY (Não Incomodar automático) e UsageStatsManager (bloqueio de apps).
 *  - iOS: Family Controls / ManagedSettings (Screen Time API) para bloquear apps,
 *         e App Intents / Focus Filters para ligar os Modos de Concentração do iPhone.
 */
import { Platform } from 'react-native';

export interface EstadoFoco {
  casa: boolean;
  descanso: boolean;
  blocoAtivo: boolean;
}

export interface Capacidades {
  silenciarNotificacoes: boolean; // Não Incomodar / Concentração
  bloquearApps: boolean; // UsageStatsManager / ManagedSettings
}

export interface FocusAutomation {
  capacidades(): Capacidades;
  /** Pede as autorizações do sistema (no mock devolve false). */
  pedirAutorizacao(): Promise<boolean>;
  /** Aplica o estado atual: silencia/bloqueia quando há Casa, Descanso ou bloco ativo. */
  sincronizar(estado: EstadoFoco): void;
}

let ultimo = '';

/** Implementação atual: regista o pedido e não mexe no telemóvel. */
const mock: FocusAutomation = {
  capacidades: () => ({ silenciarNotificacoes: false, bloquearApps: false }),
  pedirAutorizacao: async () => false,
  sincronizar(estado) {
    const k = JSON.stringify(estado);
    if (k === ultimo) return;
    ultimo = k;
    if (__DEV__) console.log(`[focusAutomation:${Platform.OS}]`, estado);
  },
};

/** Ponto único: troca-se aqui pelo módulo nativo de cada plataforma. */
export const focusAutomation: FocusAutomation = mock;

/** Há algum modo que deveria pôr as distrações em pausa? */
export const emPausa = (e: EstadoFoco) => e.casa || e.descanso || e.blocoAtivo;
