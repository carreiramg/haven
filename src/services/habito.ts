/**
 * "Força do hábito": a % de Foco / Saúde mental é elástica e não volta a zero.
 *
 * - O valor de base (`forca`) passa de dia para dia.
 * - O dia de hoje soma ou tira um pouco em cima dessa base (`deltaHoje`).
 * - Um dia mau tira no máximo 15 pontos; semanas de esforço nunca se apagam.
 */

export const FORCA_INICIAL = 60;
export const LIMITE_ECRA = 120; // minutos de telemóvel por dia antes de pesar no foco
export const QUEDA_MAX_DIA = 15;
const PISO = 20;

export interface DiaAtividade {
  waterMl: number;
  blocos: number; // blocos concluídos (qualquer atividade)
  offMin: number; // minutos em Modo Desligar
  screenMin: number; // minutos de telemóvel registados
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Quanto o dia de hoje soma (ou tira) à base. Água e blocos recuperam logo. */
export function deltaHoje(d: DiaAtividade) {
  const agua = Math.min(6, (d.waterMl / 250) * 0.75); // 2 L = +6
  const blocos = Math.min(24, d.blocos * 8); // cada bloco concluído = +8
  const desligado = Math.min(4, Math.floor(d.offMin / 30)); // +1 por cada 30 min desligado
  const ecra = Math.min(QUEDA_MAX_DIA, Math.max(0, d.screenMin - LIMITE_ECRA) * 0.1); // 2,5 h a mais = −15
  return agua + blocos + desligado - ecra;
}

export const focoAtual = (forca: number, d: DiaAtividade) => Math.round(clamp(forca + deltaHoje(d), 0, 100));

/** Um dia "vazio": sem blocos, quase sem água e sem tempo desligado. */
export const diaVazio = (d: DiaAtividade) => d.blocos === 0 && d.waterMl < 500 && d.offMin < 30;

/**
 * Fecha o dia anterior e devolve a nova base.
 * `diasSemAbrir` = dias completos sem abrir a app depois desse dia (0 se abriu ontem).
 */
export function fecharDia(forca: number, ontem: DiaAtividade, diasSemAbrir = 0) {
  let valor = clamp(forca + deltaHoje(ontem), 0, 100);
  if (diaVazio(ontem)) valor -= 10;
  valor = Math.max(forca - QUEDA_MAX_DIA, valor); // um dia mau nunca tira mais de 15
  valor -= Math.min(20, diasSemAbrir * 5); // ausência longa: desce devagar
  return clamp(Math.round(valor), Math.min(PISO, forca), 100);
}

const FRASES_ALTO = ['Consistência vale mais do que perfeição.', 'Estás a construir algo sólido.', 'Dia a dia, sem pressa.'];
const FRASES_MEDIO = ['Consistência vale mais do que perfeição.', 'Um bloco hoje já conta.', 'Recomeçar também é progresso.'];
const FRASES_BAIXO = ['Um dia mau não apaga o caminho feito.', 'Começa pequeno: um copo de água.', 'Consistência vale mais do que perfeição.'];

/** Frase curta e realista, sem culpa. Muda com o dia, não com cada toque. */
export function fraseIncentivo(valor: number, data = new Date()) {
  const lista = valor >= 70 ? FRASES_ALTO : valor >= 45 ? FRASES_MEDIO : FRASES_BAIXO;
  return lista[data.getDate() % lista.length];
}
