import React, { useEffect, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { BellOff, Check } from 'lucide-react-native';
import { Avatar, Pose } from '../Avatar';
import { SceneFull } from '../Scene';
import { Atividade, ATIVIDADES, useHaven } from '../store';
import { Bubble, vidro } from '../ui';
import { ATV_COR, F, T } from '../theme';

const POSE: Record<Atividade, Pose> = { trabalhar: 'trabalho', treinar: 'treino', zen: 'zen' };
const PAUSA_S = 5;
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** Nota discreta que aparece durante um bloco e no modo de descanso. */
export function NotaPausa({ escuro }: { escuro?: boolean }) {
  const c = escuro ? 'rgba(255,255,255,0.75)' : T.sub;
  return (
    <View testID="nota-pausa" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <BellOff size={13} color={c} strokeWidth={2.4} />
      <Text style={{ ...F.x, fontSize: 12.5, color: c }}>Notificações e apps distraídoras em pausa</Text>
    </View>
  );
}

/** Fricção para sair: 5 s de pausa antes de poder interromper o bloco. */
function PausaConsciente({ onVoltar, onSair, cor }: { onVoltar: () => void; onSair: () => void; cor: string }) {
  const { atual } = useHaven();
  const [left, setLeft] = useState(PAUSA_S);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const pode = left <= 0;
  const R = 26;
  const C = 2 * Math.PI * R;
  return (
    <View testID="pausa-consciente" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50, backgroundColor: 'rgba(20,22,40,0.55)', alignItems: 'center', justifyContent: 'center', padding: 22 }}>
      <View style={{ width: '100%', maxWidth: 360, backgroundColor: '#FFFFFF', borderRadius: 30, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 16, alignItems: 'center' }}>
        <Bubble text="Precisas mesmo de interromper agora?" />
        <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'flex-end', gap: 14 }}>
          <Avatar peso={atual.peso} mg={atual.mg} humor="neutro" acento={cor} width={120} />
          <View testID="pausa-contagem" style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center', marginBottom: 26 }}>
            <Svg width={64} height={64} style={{ position: 'absolute' }}>
              <Circle cx={32} cy={32} r={R} stroke={T.track} strokeWidth={6} fill="none" />
              <Circle cx={32} cy={32} r={R} stroke={cor} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${C}`} strokeDashoffset={C * (1 - left / PAUSA_S)} transform="rotate(-90 32 32)" />
            </Svg>
            <Text style={{ ...F.k, fontSize: 24, color: T.ink }}>{Math.max(0, left)}</Text>
          </View>
        </View>
        <Text style={{ ...F.b, fontSize: 13.5, color: T.sub, textAlign: 'center', marginTop: 4 }}>Respira fundo. Se parares agora, este bloco não conta para hoje.</Text>
        <Pressable testID="voltar-foco" onPress={onVoltar} style={({ pressed }) => ({ alignSelf: 'stretch', marginTop: 16, height: 54, borderRadius: 27, backgroundColor: cor, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.9 : 1 })}>
          <Text style={{ ...F.k, fontSize: 16.5, color: '#FFFFFF' }}>Voltar ao foco</Text>
        </Pressable>
        <Pressable testID="sair-mesmo" disabled={!pode} onPress={onSair} style={{ marginTop: 10, paddingVertical: 10, paddingHorizontal: 16 }}>
          <Text style={{ ...F.b, fontSize: 14, color: pode ? T.sub : '#D3D8E1' }}>{pode ? 'Sair mesmo assim' : `Sair mesmo assim (${left})`}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Bloco a decorrer em ecrã inteiro: o avatar faz a atividade no seu cenário; em baixo, o tempo. */
export default function Foco() {
  const { s, dispatch, atual } = useHaven();
  const [pausa, setPausa] = useState(false);
  const b = s.active!;
  const cor = ATV_COR[b.atividade].cor;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const livre = b.min == null;
  const passados = Math.max(0, Math.floor((now - b.startedAt) / 1000));
  const total = (b.min ?? 0) * 60;
  const left = livre ? 0 : Math.max(0, total - passados);
  useEffect(() => {
    if (!livre && left === 0) dispatch({ type: 'COMPLETE' });
  }, [left, livre, dispatch]);
  const nome = ATIVIDADES.find((a) => a.key === b.atividade)!.nome;
  const avW = Math.min(width * 0.62, (height - insets.top - insets.bottom - 330) / 1.15);

  return (
    <View testID="foco-ativo" style={{ flex: 1 }}>
      <SceneFull cena={ATV_COR[b.atividade].cena} id="focoCena" chao={insets.bottom + 240} />
      <View style={{ position: 'absolute', top: insets.top + 14, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, zIndex: 2, ...vidro() }}>
        <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: cor }} />
        <Text style={{ ...F.k, fontSize: 14, color: T.ink }}>{nome} · {livre ? 'tempo livre' : `${b.min} min`}</Text>
      </View>
      <View style={{ position: 'absolute', bottom: insets.bottom + 230, alignSelf: 'center', zIndex: 1 }}>
        <Avatar testID="avatar-foco" peso={atual.peso} mg={atual.mg} modo={POSE[b.atividade]} tipo={b.tipo} acento={cor} width={avW} />
      </View>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 16, borderRadius: 28, paddingHorizontal: 24, paddingVertical: 18, alignItems: 'center', gap: 12, zIndex: 2, ...vidro() }}>
        <Text testID="cronometro" style={{ ...F.k, fontSize: 64, color: T.ink, letterSpacing: -2, fontVariant: ['tabular-nums'] }}>
          {mmss(livre ? passados : left)}
        </Text>
        {!livre && (
          <View style={{ alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: 'rgba(20,24,40,0.1)', overflow: 'hidden' }}>
            <View style={{ width: `${(1 - left / total) * 100}%`, height: '100%', backgroundColor: cor, borderRadius: 4 }} />
          </View>
        )}
        {livre ? (
          <Pressable testID="terminar" onPress={() => dispatch({ type: 'TERMINAR' })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, height: 54, paddingHorizontal: 26, borderRadius: 27, backgroundColor: cor, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
            <Check size={20} color="#FFFFFF" strokeWidth={3} />
            <Text style={{ ...F.k, fontSize: 16.5, color: '#FFFFFF' }}>Terminar bloco</Text>
          </Pressable>
        ) : (
          <Pressable testID="parar" accessibilityLabel="Interromper bloco" onPress={() => setPausa(true)} style={({ pressed }) => ({ width: 64, height: 64, borderRadius: 32, backgroundColor: T.ink, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
            <View style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: '#FFFFFF' }} />
          </Pressable>
        )}
        <NotaPausa />
      </View>
      {pausa && <PausaConsciente cor={cor} onVoltar={() => setPausa(false)} onSair={() => dispatch({ type: 'STOP' })} />}
    </View>
  );
}
