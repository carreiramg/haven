import { Ctx, LIMITE_ECRA, META_AGUA } from './store';

/**
 * Uma frase curta e pessoal para o balão do avatar.
 * As regras estão por ordem de prioridade: a primeira que se aplica ganha.
 */
export function mensagem(c: Ctx, agora = new Date()): string {
  const { s, workToday, treinoToday, zenToday, foco, atual, inicio, diasAno } = c;
  const nome = s.nome ?? '';
  const h = agora.getHours();
  const ausenteHoras = (s.lastSeen - s.prevSeen) / 3600e3;
  const perdeu = inicio.peso - atual.peso;
  // próximo número redondo (múltiplo de 5) abaixo do peso atual
  const marco = Math.floor((atual.peso - 0.01) / 5) * 5;
  const falta = atual.peso - marco;

  if (ausenteHoras >= 20) return `Que bom ter-te de volta${nome ? `, ${nome}` : ''}!`;
  if (s.screenMin > LIMITE_ECRA + 60) return 'Muito telemóvel hoje. Que tal 25 min de Zen?';
  if (s.waterMl === 0 && h >= 10) return 'Ainda não bebeste água hoje. Um copo?';
  if (s.bio.length > 1 && perdeu > 0 && falta <= 1.5) return `Já estás quase nos ${marco} kg!`;
  if (s.waterMl >= META_AGUA && workToday >= 25) return 'Água em dia e trabalho feito. Estás a arrasar!';
  if (workToday >= 50) return `${workToday} min de foco a sério. Orgulho!`;
  if (treinoToday > 0) return 'Treino feito. O corpo agradece!';
  if (zenToday > 0) return 'Mente calma, dia melhor.';
  if (s.bio.length > 1 && perdeu >= 1) return `Já perdeste ${perdeu.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} kg. Continua!`;
  if (diasAno >= 10 && h < 12) return `${diasAno} dias bons este ano. Continua ao teu ritmo.`;
  if (s.waterMl > 0 && s.waterMl < META_AGUA) return `Faltam ${META_AGUA - s.waterMl} ml para os 2 L.`;
  if (foco >= 85) return 'Cabeça limpa hoje. Aproveita!';
  if (h < 12) return 'Um bloco de cada vez. Bora?';
  if (h >= 21) return 'Está quase na hora de desligar.';
  return 'Pronto para um bloco de foco?';
}

export function saudacao(nome: string | null, agora = new Date()) {
  const h = agora.getHours();
  const base = h < 6 ? 'Boa noite' : h < 13 ? 'Bom dia' : h < 20 ? 'Boa tarde' : 'Boa noite';
  return nome ? `${base}, ${nome}` : base;
}
