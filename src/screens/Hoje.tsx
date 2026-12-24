import React, { useEffect, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brain, CheckCircle2, Dumbbell, House, LayoutGrid, Laptop, Leaf, MapPin, Moon, Settings } from 'lucide-react-native';
import { Avatar } from '../Avatar';
import { SceneFull } from '../Scene';
import { saudacaoPessoal } from '../mensagens';
import { fraseIncentivo } from '../services/habito';
import { Atividade, ATIVIDADES, FUNDO_DA_ATIVIDADE, FUNDOS, useHaven } from '../store';
import { BlackBtn, Segmented, TABBAR_H, vidro, WaterGlass } from '../ui';
import { ATV_COR, F, fmtMin, T } from '../theme';
import { FolhaDefinicoes, FolhaTempo, FolhaWidget } from './Folhas';

const ATV_ICON = { trabalhar: Laptop, treinar: Dumbbell, zen: Leaf };

/** À noite (21h–6h) os controlos ficam escuros e translúcidos. */
export const eNoite = (d = new Date()) => d.getHours() >= 21 || d.getHours() < 6;

/** Botão redondo translúcido (ícones do topo). */
function Redondo({ onPress, label, testID, escuro, children, size = 40, fundo }: { onPress: () => void; label: string; testID?: string; escuro: boolean; children: React.ReactNode; size?: number; fundo?: string }) {
  return (
    <Pressable testID={testID} accessibilityLabel={label} onPress={onPress} hitSlop={4} style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', ...vidro(escuro), ...(fundo ? { backgroundColor: fundo, borderColor: fundo } : {}), transform: [{ scale: pressed ? 0.94 : 1 }] })}>
      {children}
    </Pressable>
  );
}

/** Fecho do dia: cenário inteiro, o avatar descansa e a app pede para pousar o telemóvel. */
function DiaConcluido({ escuro }: { escuro: boolean }) {
  const { s, dispatch, foco, atual, focoMinHoje } = useHaven();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const noite = s.noite === s.day || escuro;
  const fg = noite ? '#FFFFFF' : T.ink;
  const base = TABBAR_H + Math.max(insets.bottom, 12) + 12;
  return (
    <View testID="dia-concluido" style={{ flex: 1 }}>
      <SceneFull cena={noite ? 'noite' : 'casa'} id="fecho" chao={base + 210} />
      <View style={{ position: 'absolute', alignSelf: 'center', bottom: base + 200 }}>
        <Avatar peso={atual.peso} mg={atual.mg} modo={noite ? 'dormir' : 'relax'} acento={noite ? '#6C63D9' : '#FF8FA3'} width={Math.min(width * 0.62, height * 0.3)} />
      </View>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: base, borderRadius: 26, padding: 20, ...vidro(noite) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={20} color={T.mint} strokeWidth={2.6} />
          <Text style={{ ...F.x, fontSize: 14, color: T.mint }}>Dia concluído</Text>
        </View>
        <Text style={{ ...F.k, fontSize: 28, color: fg, marginTop: 6, lineHeight: 34 }}>Está feito por hoje.{'\n'}Pousa o telemóvel.</Text>
        <Text style={{ ...F.b, fontSize: 14, color: noite ? 'rgba(255,255,255,0.75)' : T.sub, marginTop: 10 }}>
          {(s.waterMl / 1000).toLocaleString('pt-PT')} L · {fmtMin(focoMinHoje)} de foco · {foco}%. {fraseIncentivo(foco)}
        </Text>
        <Text testID="reabrir" onPress={() => dispatch({ type: 'REABRIR_DIA' })} style={{ ...F.b, fontSize: 13, color: noite ? 'rgba(255,255,255,0.55)' : T.faint, marginTop: 14, textDecorationLine: 'underline' }}>
          Reabrir o dia
        </Text>
      </View>
    </View>
  );
}

export default function Hoje() {
  const { s, dispatch, foco, atual, metasHoje, diaConcluido } = useHaven();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [atv, setAtv] = useState<Atividade>('trabalhar');
  const [folha, setFolha] = useState<null | 'tempo' | 'definicoes' | 'widget'>(null);
  const [agora, setAgora] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  const escuro = eNoite(agora);
  if (diaConcluido) return <DiaConcluido escuro={escuro} />;

  const fg = escuro ? '#FFFFFF' : T.ink;
  const sub = escuro ? 'rgba(255,255,255,0.78)' : T.sub;
  const { titulo, frase } = saudacaoPessoal(s.nome, atv, atual.peso, s.waterMl, agora);
  const humor = foco < 50 ? 'cansado' : foco >= 75 ? 'feliz' : 'neutro';
  const escolher = (a: Atividade) => {
    setAtv(a);
    dispatch({ type: 'SET_FUNDO', fundo: FUNDO_DA_ATIVIDADE[a] });
  };
  const proximoFundo = () => {
    const i = FUNDOS.findIndex((f) => f.key === s.fundo);
    dispatch({ type: 'SET_FUNDO', fundo: FUNDOS[(i + 1) % FUNDOS.length].key });
  };
  const base = TABBAR_H + Math.max(insets.bottom, 12) + 12; // por cima da barra de separadores
  const cartaoH = 136;
  const avW = Math.max(120, Math.min(width * 0.55, 220, (height - base - cartaoH - insets.top - 150) / 1.2));

  return (
    <View testID="screen-hoje" style={{ flex: 1 }}>
      {/* cenário em ecrã inteiro */}
      <SceneFull cena={escuro && s.fundo === 'casa' ? 'noite' : s.fundo} id="hojeCena" chao={base + cartaoH + 18} />

      {/* topo: saudação, foco e atalhos */}
      <View style={{ position: 'absolute', top: insets.top + 10, left: 16, right: 16, gap: 10, zIndex: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flex: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, ...vidro(escuro) }}>
            <Text testID="ola" style={{ ...F.k, fontSize: 22, color: fg }} numberOfLines={1}>
              {titulo}
            </Text>
            <Text testID="frase" style={{ ...F.x, fontSize: 14, color: sub, marginTop: 1 }} numberOfLines={1}>
              {frase}
            </Text>
          </View>
          <Redondo testID="abrir-definicoes" label="Definições" escuro={escuro} onPress={() => setFolha('definicoes')}>
            <Settings size={18} color={fg} strokeWidth={2.2} />
          </Redondo>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View testID="foco-card" style={{ flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8, ...vidro(escuro) }}>
            <Brain size={16} color={escuro ? '#B9A8FF' : T.violet} strokeWidth={2.4} />
            <Text testID="foco-pct" style={{ ...F.k, fontSize: 15, color: fg, minWidth: 38 }}>
              {foco}%
            </Text>
            <View style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: escuro ? 'rgba(255,255,255,0.18)' : 'rgba(20,24,40,0.1)', overflow: 'hidden' }}>
              <View style={{ width: `${foco}%`, height: '100%', borderRadius: 3, backgroundColor: escuro ? '#B9A8FF' : T.violet }} />
            </View>
          </View>
          <Redondo testID="mudar-fundo" label={`Fundo: ${FUNDOS.find((f) => f.key === s.fundo)?.nome}`} escuro={escuro} size={44} onPress={proximoFundo}>
            <MapPin size={18} color={fg} strokeWidth={2.2} />
          </Redondo>
          <Redondo testID="abrir-widget" label="Ver o widget" escuro={escuro} size={44} onPress={() => setFolha('widget')}>
            <LayoutGrid size={18} color={fg} strokeWidth={2.2} />
          </Redondo>
          <Redondo testID="desligar-casa" label="Modo casa" escuro={escuro} size={44} fundo="#3FA7A0" onPress={() => dispatch({ type: 'DESLIGAR', modo: 'casa' })}>
            <House size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Redondo>
          <Redondo testID="desligar-noite" label="Modo de descanso" escuro={escuro} size={44} fundo="#1F2253" onPress={() => dispatch({ type: 'DESLIGAR', modo: 'noite' })}>
            <Moon size={17} color="#FFE9A8" fill="#FFE9A8" strokeWidth={2.4} />
          </Redondo>
        </View>
      </View>

      {/* avatar ao centro e copo ao lado */}
      <View style={{ position: 'absolute', alignSelf: 'center', bottom: base + cartaoH + 8, zIndex: 1 }}>
        <Avatar peso={atual.peso} mg={atual.mg} humor={humor} acento={ATV_COR[atv].cor} width={avW} />
      </View>
      <View style={{ position: 'absolute', right: 16, bottom: base + cartaoH + 18, width: 84, alignItems: 'center', borderRadius: 20, paddingVertical: 8, zIndex: 2, ...vidro(escuro) }}>
        <WaterGlass size={40} />
      </View>

      {/* metas cumpridas: fechar o dia */}
      {metasHoje && (
        <Pressable testID="concluir-dia" onPress={() => dispatch({ type: 'CONCLUIR_DIA' })} style={{ position: 'absolute', left: 16, bottom: base + cartaoH + 18, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, paddingHorizontal: 14, height: 40, zIndex: 2, ...vidro(escuro) }}>
          <CheckCircle2 size={18} color={T.mint} strokeWidth={2.6} />
          <Text style={{ ...F.k, fontSize: 14, color: fg }}>Concluir o dia</Text>
        </Pressable>
      )}

      {/* em baixo: só as 3 atividades e ▶ Iniciar */}
      <View testID="trabalho-card" style={{ position: 'absolute', left: 16, right: 16, bottom: base, height: cartaoH, borderRadius: 26, padding: 12, gap: 10, zIndex: 2, ...vidro(escuro) }}>
        <Segmented escuro={escuro} testIDPrefix="atv" items={ATIVIDADES.map((a) => ({ key: a.key, label: a.nome, cor: ATV_COR[a.key].cor, Icon: ATV_ICON[a.key] }))} value={atv} onChange={escolher} />
        <BlackBtn testID="iniciar-bloco" label="Iniciar" onPress={() => setFolha('tempo')} />
      </View>

      {folha === 'tempo' && <FolhaTempo atividade={atv} onClose={() => setFolha(null)} />}
      {folha === 'definicoes' && <FolhaDefinicoes onClose={() => setFolha(null)} />}
      {folha === 'widget' && <FolhaWidget onClose={() => setFolha(null)} />}
    </View>
  );
}
