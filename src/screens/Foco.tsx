import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dumbbell, Laptop, Leaf } from 'lucide-react-native';
import { Avatar, Pose } from '../Avatar';
import { Scene } from '../Scene';
import { Atividade, ATIVIDADES, Tipo, TIPOS, useHaven } from '../store';
import { BlackBtn, Pill, Segmented, st } from '../ui';
import { ATV_COR, F, T, TIPO_COR } from '../theme';

const POSE: Record<Atividade, Pose> = { trabalhar: 'trabalho', treinar: 'treino', zen: 'zen' };
const ATV_ICON = { trabalhar: Laptop, treinar: Dumbbell, zen: Leaf };

/** Ecrã de bloqueio: o avatar faz a atividade no seu cenário; em baixo, cronómetro e um botão de parar. */
function Ativo() {
  const { s, dispatch, atual } = useHaven();
  const b = s.active!;
  const cor = b.atividade === 'trabalhar' ? TIPO_COR[b.tipo].cor : ATV_COR[b.atividade].cor;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const total = b.min * 60;
  const left = Math.max(0, Math.round(total - (now - b.startedAt) / 1000));
  useEffect(() => {
    if (left === 0) dispatch({ type: 'COMPLETE' });
  }, [left, dispatch]);
  const nome = b.atividade === 'trabalhar' ? TIPOS.find((t) => t.key === b.tipo)!.nome : ATIVIDADES.find((a) => a.key === b.atividade)!.nome;
  const sceneH = Math.round(height * 0.6);
  const avW = Math.min(width * 0.6, (sceneH - 110) / 1.2);
  return (
    <View testID="foco-ativo" style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <View style={{ height: sceneH, overflow: 'hidden' }}>
        <Scene cena={ATV_COR[b.atividade].cena} id="focoCena" />
        <View style={{ position: 'absolute', top: insets.top + 18, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, zIndex: 2 }}>
          <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: cor }} />
          <Text style={{ ...F.k, fontSize: 14, color: T.ink }}>{nome} · sem distrações</Text>
        </View>
        <View style={{ position: 'absolute', bottom: 20, alignSelf: 'center', zIndex: 1 }}>
          <Avatar testID="avatar-foco" peso={atual.peso} mg={atual.mg} modo={POSE[b.atividade]} tipo={b.tipo} acento={cor} width={avW} />
        </View>
      </View>
      <View style={{ flex: 1, marginTop: -26, backgroundColor: '#FFFFFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, alignItems: 'center', justifyContent: 'space-around', paddingBottom: insets.bottom + 10, paddingHorizontal: 40 }}>
        <View style={{ alignItems: 'center', alignSelf: 'stretch' }}>
          <Text testID="cronometro" style={{ ...F.k, fontSize: 72, color: T.ink, letterSpacing: -2, fontVariant: ['tabular-nums'] }}>
            {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
          </Text>
          <View style={{ alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: T.track, overflow: 'hidden' }}>
            <View style={{ width: `${(1 - left / total) * 100}%`, height: '100%', backgroundColor: cor, borderRadius: 4 }} />
          </View>
        </View>
        <Pressable testID="parar" onPress={() => dispatch({ type: 'STOP' })} style={({ pressed }) => ({ width: 76, height: 76, borderRadius: 38, backgroundColor: T.ink, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.94 : 1 }] })}>
          <View style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: '#FFFFFF' }} />
        </Pressable>
      </View>
    </View>
  );
}

export default function Foco() {
  const { s, dispatch, atual } = useHaven();
  const insets = useSafeAreaInsets();
  const [atv, setAtv] = useState<Atividade>('trabalhar');
  const [tipo, setTipo] = useState<Tipo>('deep');
  const [min, setMin] = useState(25);
  if (s.active) return <Ativo />;
  const cor = atv === 'trabalhar' ? TIPO_COR[tipo].cor : ATV_COR[atv].cor;
  return (
    <ScrollView testID="screen-foco" style={st.screen} contentContainerStyle={[st.content, { paddingTop: insets.top + 18 }]}>
      <Text style={st.h1}>Foco</Text>
      <Text style={[st.sub, { marginTop: 2 }]}>Um bloco, uma tarefa. O telemóvel fica de lado.</Text>
      <View style={{ height: 230, borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', marginVertical: 16 }}>
        <Scene cena={ATV_COR[atv].cena} id="fHero" />
        <View style={{ zIndex: 1, marginBottom: -4 }}>
          <Avatar peso={atual.peso} mg={atual.mg} modo={POSE[atv]} tipo={tipo} acento={cor} width={180} />
        </View>
      </View>
      <Segmented testIDPrefix="f-atv" items={ATIVIDADES.map((a) => ({ key: a.key, label: a.nome, cor: ATV_COR[a.key].cor, Icon: ATV_ICON[a.key] }))} value={atv} onChange={setAtv} />
      {atv === 'trabalhar' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 12 }}>
          {TIPOS.map((t) => (
            <Pill key={t.key} testID={`f-tipo-${t.key}`} label={t.nome} on={tipo === t.key} color={TIPO_COR[t.key].cor} soft={TIPO_COR[t.key].suave} onPress={() => setTipo(t.key)} />
          ))}
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 12, marginBottom: 20 }}>
        {[25, 45, 60, 90].map((m) => (
          <Pill key={m} testID={`f-min-${m}`} label={`${m} min`} on={min === m} color={T.ink} soft="#FFFFFF" onPress={() => setMin(m)} />
        ))}
      </View>
      <BlackBtn testID="f-iniciar" label="Iniciar bloco" onPress={() => dispatch({ type: 'START', atividade: atv, tipo, min })} />
    </ScrollView>
  );
}
