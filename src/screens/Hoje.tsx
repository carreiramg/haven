import React, { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Brain, CheckCircle2, Dumbbell, House, Laptop, Leaf, Minus, Moon, Plus } from 'lucide-react-native';
import { Avatar } from '../Avatar';
import { Scene } from '../Scene';
import { mensagem } from '../mensagens';
import { fraseIncentivo } from '../services/habito';
import { Atividade, ATIVIDADES, LIMITE_ECRA, META_AGUA, Tipo, TIPOS, useHaven } from '../store';
import { BlackBtn, Bubble, Card, Grad, Segmented, st, WaterGlass } from '../ui';
import { ATV_COR, F, fmtMin, focoGrad, T, TIPO_COR } from '../theme';

const ATV_ICON = { trabalhar: Laptop, treinar: Dumbbell, zen: Leaf };
const ATV_NOTA: Record<Atividade, string> = {
  trabalhar: '',
  treinar: 'Bloco de treino · o avatar vai para o ginásio',
  zen: 'Bloco de calma · respira, sem ecrãs',
};

function FocoCard() {
  const { s, dispatch, foco } = useHaven();
  const [edit, setEdit] = useState(false);
  const round = (d: number, Icon: typeof Plus, id: string) => (
    <Pressable testID={id} onPress={() => dispatch({ type: 'SET_SCREEN', min: s.screenMin + d })} hitSlop={8} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={15} color="#FFFFFF" strokeWidth={3} />
    </Pressable>
  );
  return (
    <View testID="foco-card" style={{ borderRadius: 24, paddingHorizontal: 18, paddingVertical: 13, overflow: 'hidden' }}>
      <Grad id="focoGrad" colors={focoGrad(foco)} radius={24} />
      <View style={{ position: 'absolute', right: -30, top: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.12)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
            <Brain size={16} color="#FFFFFF" strokeWidth={2.4} />
          </View>
          <Text style={{ ...F.x, fontSize: 14.5, color: '#FFFFFF' }}>Foco · Saúde mental</Text>
        </View>
        <Text testID="foco-pct" style={{ ...F.k, fontSize: 38, color: '#FFFFFF', letterSpacing: -1.5, lineHeight: 42 }}>
          {foco}%
        </Text>
      </View>
      <View style={{ height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden', marginTop: 4 }}>
        <View style={{ width: `${foco}%`, height: '100%', borderRadius: 5, backgroundColor: '#FFFFFF' }} />
      </View>
      <Pressable testID="ecra-toggle" onPress={() => setEdit((e) => !e)} hitSlop={6}>
        <Text style={{ ...F.b, fontSize: 12.5, color: 'rgba(255,255,255,0.92)', marginTop: 8 }}>
          Telemóvel hoje {fmtMin(s.screenMin)} · limite {fmtMin(LIMITE_ECRA)} {edit ? '' : '›'}
        </Text>
      </Pressable>
      {edit && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
          {round(-15, Minus, 'ecra-menos')}
          <Text style={{ ...F.k, fontSize: 16, color: '#FFFFFF', minWidth: 56, textAlign: 'center' }}>{fmtMin(s.screenMin)}</Text>
          {round(15, Plus, 'ecra-mais')}
        </View>
      )}
    </View>
  );
}

/** Ecrã de fecho: metas feitas, nada mais para tocar. */
function DiaConcluido() {
  const { s, dispatch, foco, atual, focoMinHoje } = useHaven();
  const { height } = useWindowDimensions();
  const noite = s.noite === s.day;
  const chips = [`${(s.waterMl / 1000).toLocaleString('pt-PT')} L de água`, `${fmtMin(focoMinHoje)} de foco`, `Foco ${foco}%`];
  return (
    <View testID="dia-concluido" style={{ marginTop: 4 }}>
      <View style={{ height: Math.min(360, height * 0.44), borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' }}>
        <Scene cena={noite ? 'noite' : 'casa'} id="fecho" />
        <View style={{ zIndex: 1, marginBottom: 4 }}>
          <Avatar peso={atual.peso} mg={atual.mg} modo={noite ? 'dormir' : 'relax'} acento={noite ? '#6C63D9' : '#FF8FA3'} width={230} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22 }}>
        <CheckCircle2 size={22} color={T.mint} strokeWidth={2.6} />
        <Text style={{ ...F.x, fontSize: 14, color: T.mint }}>Dia concluído</Text>
      </View>
      <Text style={{ ...F.k, fontSize: 30, color: T.ink, letterSpacing: -0.5, marginTop: 6, lineHeight: 36 }}>Está feito por hoje.{'\n'}Pousa o telemóvel.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
        {chips.map((c) => (
          <View key={c} style={{ backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: T.line, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 }}>
            <Text style={{ ...F.x, fontSize: 13, color: T.ink }}>{c}</Text>
          </View>
        ))}
      </View>
      <Text style={{ ...F.b, fontSize: 14, color: T.sub, marginTop: 14 }}>{fraseIncentivo(foco)} Amanhã há mais.</Text>
      <Text testID="reabrir" onPress={() => dispatch({ type: 'REABRIR_DIA' })} style={{ ...F.b, fontSize: 13, color: T.faint, marginTop: 22, textDecorationLine: 'underline' }}>
        Reabrir o dia
      </Text>
    </View>
  );
}

export default function Hoje({ onStart }: { onStart: () => void }) {
  const haven = useHaven();
  const { s, dispatch, foco, atual, workToday, workWeek, treinoToday, zenToday, metasHoje, diaConcluido } = haven;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [atv, setAtv] = useState<Atividade>('trabalhar');
  const [tipo, setTipo] = useState<Tipo>('deep');
  const W = Math.min(width, 480) - 36;
  const humor = foco < 50 ? 'cansado' : foco >= 75 ? 'feliz' : 'neutro';
  const extra = [treinoToday ? `treino ${fmtMin(treinoToday)}` : '', zenToday ? `zen ${fmtMin(zenToday)}` : ''].filter(Boolean).join(' · ');

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
      <View style={{ flex: 1 }}>
        <Text testID="ola" style={[st.h1, { fontSize: 27 }]}>
          Olá{s.nome ? `, ${s.nome}` : ''}
        </Text>
        <Text style={[st.sub, { fontSize: 13 }]}>{new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
      </View>
      {!diaConcluido && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable testID="desligar-casa" accessibilityLabel="Modo desligar: em casa" onPress={() => dispatch({ type: 'DESLIGAR', modo: 'casa' })} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#3FA7A0', alignItems: 'center', justifyContent: 'center' }}>
            <House size={19} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
          <Pressable testID="desligar-noite" accessibilityLabel="Modo desligar: noite" onPress={() => dispatch({ type: 'DESLIGAR', modo: 'noite' })} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#1F2253', alignItems: 'center', justifyContent: 'center' }}>
            <Moon size={18} color="#FFE9A8" fill="#FFE9A8" strokeWidth={2.4} />
          </Pressable>
        </View>
      )}
    </View>
  );

  if (diaConcluido)
    return (
      <ScrollView testID="screen-hoje" style={st.screen} contentContainerStyle={[st.content, { paddingTop: insets.top + 12 }]}>
        {header}
        <DiaConcluido />
      </ScrollView>
    );

  return (
    <ScrollView testID="screen-hoje" style={st.screen} contentContainerStyle={[st.content, { paddingTop: insets.top + 12 }]}>
      {header}
      <FocoCard />

      <View testID="cena" style={{ height: 204, borderRadius: 26, overflow: 'hidden', marginVertical: 10 }}>
        <Scene cena={ATV_COR[atv].cena} id="hojeCena" />
        <View style={{ position: 'absolute', left: 12, top: 12, zIndex: 2 }}>
          <Bubble testID="balao" text={metasHoje ? 'Metas de hoje cumpridas. Fechas o dia?' : mensagem(haven)} />
        </View>
        <View style={{ position: 'absolute', left: Math.max(0, (W - 108) / 2 - 78), bottom: -4, zIndex: 1 }}>
          <Avatar peso={atual.peso} mg={atual.mg} humor={humor} acento={ATV_COR[atv].cor} width={140} />
        </View>
        <View style={{ position: 'absolute', right: 10, bottom: 10, width: 96, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 20, paddingVertical: 8, zIndex: 2 }}>
          <WaterGlass size={42} />
        </View>
      </View>

      <Card testID="trabalho-card" style={{ paddingVertical: 14, paddingHorizontal: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={st.label}>Trabalho efetivo hoje</Text>
            <Text style={{ ...F.b, fontSize: 12, color: T.faint, marginTop: 1 }} numberOfLines={1}>
              {fmtMin(workWeek)} esta semana · só tempo com interação{extra ? ` · ${extra}` : ''}
            </Text>
          </View>
          <Text testID="trabalho-min" style={{ ...F.k, fontSize: 34, color: T.ink, letterSpacing: -1.2 }}>
            {fmtMin(workToday)}
          </Text>
        </View>
        <View style={{ marginTop: 10 }}>
          <Segmented testIDPrefix="atv" items={ATIVIDADES.map((a) => ({ key: a.key, label: a.nome, cor: ATV_COR[a.key].cor, Icon: ATV_ICON[a.key] }))} value={atv} onChange={setAtv} />
        </View>
        <View style={{ height: 38, marginTop: 10, justifyContent: 'center' }}>
          {atv === 'trabalhar' ? (
            <View style={{ flexDirection: 'row', gap: 5 }}>
              {TIPOS.map((t) => {
                const on = tipo === t.key;
                const c = TIPO_COR[t.key];
                return (
                  <Pressable key={t.key} testID={`tipo-${t.key}`} onPress={() => setTipo(t.key)} style={({ pressed }) => ({ flexGrow: 1, flexShrink: 1, height: 34, paddingHorizontal: 6, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.cor : c.suave, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                    <Text numberOfLines={1} style={{ ...F.x, fontSize: 12.5, color: on ? '#FFFFFF' : T.ink }}>
                      {t.nome}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Text style={{ ...F.b, fontSize: 13, color: T.sub }}>{ATV_NOTA[atv]}</Text>
          )}
        </View>
        <View style={{ marginTop: 10 }}>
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

      {metasHoje && (
        <Pressable testID="concluir-dia" onPress={() => dispatch({ type: 'CONCLUIR_DIA' })} style={({ pressed }) => ({ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#DDF7EC', borderRadius: 20, padding: 16, opacity: pressed ? 0.85 : 1 })}>
          <CheckCircle2 size={22} color={T.mint} strokeWidth={2.6} />
          <View style={{ flex: 1 }}>
            <Text style={{ ...F.k, fontSize: 15.5, color: T.ink }}>Concluir o dia</Text>
            <Text style={{ ...F.b, fontSize: 12.5, color: T.sub }}>
              {META_AGUA / 1000} L de água e foco feito. Podes fechar a app.
            </Text>
          </View>
        </Pressable>
      )}
    </ScrollView>
  );
}
