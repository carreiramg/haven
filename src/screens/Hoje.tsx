import React, { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brain, Dumbbell, Flame, House, Laptop, Leaf, Minus, Moon, Plus } from 'lucide-react-native';
import { Avatar } from '../Avatar';
import { Scene } from '../Scene';
import { mensagem } from '../mensagens';
import { Atividade, ATIVIDADES, LIMITE_ECRA, Tipo, TIPOS, useHaven } from '../store';
import { BlackBtn, Bubble, Card, Grad, Pill, Segmented, st, WaterGlass } from '../ui';
import { ATV_COR, F, fmtMin, focoGrad, T, TIPO_COR } from '../theme';

const ATV_ICON = { trabalhar: Laptop, treinar: Dumbbell, zen: Leaf };

function FocoCard() {
  const { s, dispatch, foco } = useHaven();
  const [edit, setEdit] = useState(false);
  const round = (d: number, Icon: typeof Plus, id: string) => (
    <Pressable testID={id} onPress={() => dispatch({ type: 'SET_SCREEN', min: s.screenMin + d })} hitSlop={8} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={16} color="#FFFFFF" strokeWidth={3} />
    </Pressable>
  );
  return (
    <View testID="foco-card" style={{ borderRadius: 26, paddingHorizontal: 20, paddingVertical: 16, overflow: 'hidden' }}>
      <Grad id="focoGrad" colors={focoGrad(foco)} radius={26} />
      <View style={{ position: 'absolute', right: -30, top: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.12)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
          <Brain size={17} color="#FFFFFF" strokeWidth={2.4} />
        </View>
        <Text style={{ ...F.x, fontSize: 15, color: '#FFFFFF' }}>Foco · Saúde mental</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 2 }}>
        <Text testID="foco-pct" style={{ ...F.k, fontSize: 46, color: '#FFFFFF', letterSpacing: -2, lineHeight: 52 }}>
          {foco}%
        </Text>
        <Text style={{ ...F.x, fontSize: 13, color: 'rgba(255,255,255,0.92)', marginBottom: 10 }}>{foco >= 75 ? 'Em grande forma' : foco >= 50 ? 'Bom ritmo' : 'Pousa o telemóvel'}</Text>
      </View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}>
        <View style={{ width: `${foco}%`, height: '100%', borderRadius: 5, backgroundColor: '#FFFFFF' }} />
      </View>
      <Pressable testID="ecra-toggle" onPress={() => setEdit((e) => !e)} hitSlop={6}>
        <Text style={{ ...F.b, fontSize: 13, color: 'rgba(255,255,255,0.92)', marginTop: 10 }}>
          Telemóvel hoje {fmtMin(s.screenMin)} · limite {fmtMin(LIMITE_ECRA)} {edit ? '' : '›'}
        </Text>
      </Pressable>
      {edit && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
          {round(-15, Minus, 'ecra-menos')}
          <Text style={{ ...F.k, fontSize: 17, color: '#FFFFFF', minWidth: 56, textAlign: 'center' }}>{fmtMin(s.screenMin)}</Text>
          {round(15, Plus, 'ecra-mais')}
        </View>
      )}
    </View>
  );
}

export default function Hoje({ onStart }: { onStart: () => void }) {
  const haven = useHaven();
  const { s, dispatch, foco, atual, workToday, workWeek, treinoToday, zenToday, streak } = haven;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [atv, setAtv] = useState<Atividade>('trabalhar');
  const [tipo, setTipo] = useState<Tipo>('deep');
  const W = Math.min(width, 480) - 36;
  const humor = foco < 50 ? 'cansado' : foco >= 75 ? 'feliz' : 'neutro';
  const extra = [treinoToday ? `treino ${fmtMin(treinoToday)}` : '', zenToday ? `zen ${fmtMin(zenToday)}` : ''].filter(Boolean).join(' · ');
  return (
    <ScrollView testID="screen-hoje" style={st.screen} contentContainerStyle={[st.content, { paddingTop: insets.top + 14 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View style={{ flex: 1 }}>
          <Text testID="ola" style={st.h1}>
            Olá{s.nome ? `, ${s.nome}` : ''}
          </Text>
          <Text style={st.sub}>{new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        </View>
        <View testID="streak" style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: T.line, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 }}>
          <Flame size={17} color={T.coral} fill="#FFB199" />
          <Text style={{ ...F.k, fontSize: 15, color: T.ink }}>{streak}</Text>
          <Text style={{ ...F.b, fontSize: 12, color: T.sub }}>{streak === 1 ? 'dia' : 'dias'}</Text>
        </View>
      </View>

      <FocoCard />

      <View testID="cena" style={{ height: 250, borderRadius: 28, overflow: 'hidden', marginVertical: 12 }}>
        <Scene cena={ATV_COR[atv].cena} id="hojeCena" />
        <View style={{ position: 'absolute', left: 14, top: 14, zIndex: 2 }}>
          <Bubble testID="balao" text={mensagem(haven)} />
        </View>
        <View style={{ position: 'absolute', left: Math.max(0, (W - 112) / 2 - 92), bottom: -4, zIndex: 1 }}>
          <Avatar testID="avatar" peso={atual.peso} mg={atual.mg} humor={humor} acento={ATV_COR[atv].cor} width={168} />
        </View>
        <View style={{ position: 'absolute', right: 12, bottom: 12, width: 100, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 22, paddingVertical: 10, zIndex: 2 }}>
          <WaterGlass size={50} />
        </View>
      </View>

      <Card testID="trabalho-card" style={{ paddingVertical: 16 }}>
        <Text style={st.label}>Trabalho efetivo hoje</Text>
        <Text testID="trabalho-min" style={{ ...F.k, fontSize: 42, color: T.ink, letterSpacing: -1.5, marginTop: 2, lineHeight: 48 }}>
          {fmtMin(workToday)}
        </Text>
        <Text style={{ ...F.b, fontSize: 12.5, color: T.faint }}>
          {fmtMin(workWeek)} esta semana · só tempo com interação{extra ? ` · ${extra}` : ''}
        </Text>
        <View style={{ marginTop: 14 }}>
          <Segmented testIDPrefix="atv" items={ATIVIDADES.map((a) => ({ key: a.key, label: a.nome, cor: ATV_COR[a.key].cor, Icon: ATV_ICON[a.key] }))} value={atv} onChange={setAtv} />
        </View>
        {atv === 'trabalhar' && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {TIPOS.map((t) => (
              <Pill key={t.key} testID={`tipo-${t.key}`} label={t.nome} on={tipo === t.key} color={TIPO_COR[t.key].cor} soft={TIPO_COR[t.key].suave} onPress={() => setTipo(t.key)} />
            ))}
          </View>
        )}
        <View style={{ marginTop: 14 }}>
          <BlackBtn
            testID="iniciar-bloco"
            label="Iniciar bloco"
            onPress={() => {
              dispatch({ type: 'START', atividade: atv, tipo, min: 25 });
              onStart();
            }}
          />
        </View>
      </Card>

      <Card testID="desligar-card" style={{ marginTop: 12, paddingVertical: 16 }}>
        <Text style={st.label}>Modo desligar</Text>
        <Text style={{ ...F.b, fontSize: 12.5, color: T.sub, marginTop: 2 }}>Para a hora de dormir ou quando chegas a casa.</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {[
            { k: 'noite' as const, l: 'Noite', Icon: Moon, bg: '#1F2253', fg: '#FFE9A8' },
            { k: 'casa' as const, l: 'Em casa', Icon: House, bg: '#3FA7A0', fg: '#FFFFFF' },
          ].map(({ k, l, Icon, bg, fg }) => (
            <Pressable key={k} testID={`desligar-${k}`} onPress={() => dispatch({ type: 'DESLIGAR', modo: k })} style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: bg, borderRadius: 18, padding: 14, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <Icon size={22} color={fg} fill={k === 'noite' ? fg : 'none'} strokeWidth={2.4} />
              <Text style={{ ...F.k, fontSize: 16, color: '#FFFFFF' }}>{l}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
    </ScrollView>
  );
}
