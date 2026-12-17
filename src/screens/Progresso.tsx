import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Minus, Plus, TrendingDown, TrendingUp } from 'lucide-react-native';
import { Avatar } from '../Avatar';
import { dayStr, useHaven } from '../store';
import Svg, { Path } from 'react-native-svg';
import { fraseIncentivo } from '../services/habito';
import { BlackBtn, Card, Grad, st } from '../ui';
import { F, fmt1, focoGrad, T } from '../theme';

const MESES = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

function Num({ label, value, set, step, unit, id, cor }: { label: string; value: number; set: (v: number) => void; step: number; unit: string; id: string; cor: string }) {
  const b = (d: number, Icon: typeof Plus, sfx: string) => (
    <Pressable testID={`${id}-${sfx}`} onPress={() => set(Math.round((value + d) * 10) / 10)} hitSlop={8} style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, backgroundColor: pressed ? cor : T.track, alignItems: 'center', justifyContent: 'center' })}>
      <Icon size={17} color={T.ink} strokeWidth={3} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cor, marginRight: 10 }} />
      <Text style={{ ...F.x, fontSize: 15.5, color: T.ink, flex: 1 }}>{label}</Text>
      {b(-step, Minus, 'menos')}
      <Text testID={id} style={{ ...F.k, fontSize: 20, color: T.ink, width: 96, textAlign: 'center' }}>
        {fmt1(value)} <Text style={{ ...F.b, fontSize: 13, color: T.sub }}>{unit}</Text>
      </Text>
      {b(step, Plus, 'mais')}
    </View>
  );
}

function Ano({ W }: { W: number }) {
  const { s, dispatch } = useHaven();
  const y = new Date().getFullYear();
  const today = dayStr();
  const lab = 16;
  const colW = (W - lab) / 12;
  const cw = Math.min(17, colW - 5);
  return (
    <View>
      <View style={{ flexDirection: 'row', marginLeft: lab, marginBottom: 4 }}>
        {MESES.map((m, i) => (
          <Text key={i} style={{ width: colW, textAlign: 'center', ...F.x, fontSize: 10.5, color: T.sub }}>
            {m}
          </Text>
        ))}
      </View>
      {Array.from({ length: 31 }).map((_, d) => (
        <View key={d} style={{ flexDirection: 'row', height: 11.5, alignItems: 'center' }}>
          <Text style={{ width: lab, ...F.b, fontSize: 8.5, color: T.faint }}>{[1, 10, 20, 31].includes(d + 1) ? d + 1 : ''}</Text>
          {MESES.map((_, mo) => {
            const date = new Date(y, mo, d + 1);
            if (date.getMonth() !== mo) return <View key={mo} style={{ width: colW }} />;
            const k = dayStr(date);
            const on = s.marked.includes(k);
            const fut = k > today;
            return (
              <Pressable key={mo} testID={`dia-${k}`} disabled={fut} onPress={() => dispatch({ type: 'TOGGLE_DAY', date: k })} style={{ width: colW, alignItems: 'center' }}>
                <View style={{ width: cw, height: 8.5, borderRadius: 3, backgroundColor: on ? T.mint : fut ? 'transparent' : T.track, borderWidth: k === today ? 2 : fut ? 1 : 0, borderColor: k === today ? T.coral : T.track }} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** Barra elástica: mostra a força acumulada, sem contador que volta a zero. */
function ForcaHabito({ valor, historico, W }: { valor: number; historico: { day: string; valor: number }[]; W: number }) {
  const pts = [...historico.slice(-27).map((h) => h.valor), valor];
  const H = 46;
  const step = pts.length > 1 ? W / (pts.length - 1) : W;
  const y = (v: number) => H - 4 - (v / 100) * (H - 8);
  const path = pts.map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const nivel = valor >= 75 ? 'Forte' : valor >= 50 ? 'A crescer' : 'A recuperar';
  return (
    <Card testID="forca-habito" style={{ marginTop: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={st.label}>Força do hábito</Text>
        <Text style={{ ...F.k, fontSize: 24, color: T.ink, letterSpacing: -0.6 }}>{valor}%</Text>
      </View>
      <View style={{ height: 12, borderRadius: 6, backgroundColor: T.track, marginTop: 10, overflow: 'hidden' }}>
        <View style={{ width: `${valor}%`, height: '100%', borderRadius: 6, overflow: 'hidden' }}>
          <Grad id="forcaGrad" colors={focoGrad(valor)} radius={6} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ ...F.x, fontSize: 12.5, color: T.ink }}>{nivel}</Text>
        <Text style={{ ...F.b, fontSize: 12, color: T.faint }}>um dia mau tira no máx. 15%</Text>
      </View>
      {pts.length > 2 && (
        <Svg width={W} height={H} style={{ marginTop: 10 }}>
          <Path d={`${path} L${W},${H} L0,${H} Z`} fill="#EEE9FF" />
          <Path d={path} stroke={T.violet} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
      )}
      <Text testID="incentivo" style={{ ...F.x, fontSize: 15, color: T.ink, marginTop: 10 }}>
        {fraseIncentivo(valor)}
      </Text>
      <Text style={{ ...F.b, fontSize: 12.5, color: T.sub, marginTop: 3 }}>Um bloco de foco ou o copo cheio recuperam logo parte da força.</Text>
    </Card>
  );
}

export default function Progresso() {
  const { s, dispatch, inicio, atual, foco } = useHaven();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 480) - 36;
  const [peso, setPeso] = useState(atual.peso);
  const [mg, setMg] = useState(atual.mg);
  useEffect(() => {
    setPeso(atual.peso);
    setMg(atual.mg);
  }, [atual.id]);
  const half = (W - 10) / 2;
  const dP = atual.peso - inicio.peso;
  const dM = atual.mg - inicio.mg;
  const total = s.marked.filter((d) => d.startsWith(String(new Date().getFullYear()))).length;
  const chip = (txt: string, good: boolean, id: string) => (
    <View testID={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: good ? '#DDF7EC' : '#FFE3DD', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 }}>
      {good ? <TrendingDown size={14} color={T.mint} strokeWidth={3} /> : <TrendingUp size={14} color={T.coral} strokeWidth={3} />}
      <Text style={{ ...F.k, fontSize: 13.5, color: good ? '#0E8F62' : '#D8432A' }}>{txt}</Text>
    </View>
  );
  const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmt1(Math.abs(v));
  return (
    <ScrollView testID="screen-progresso" style={st.screen} contentContainerStyle={[st.content, { paddingTop: insets.top + 18 }]}>
      <Text style={st.h1}>Progresso</Text>
      <Text style={[st.sub, { marginTop: 2 }]}>O teu corpo e a tua consistência.</Text>

      <View testID="antes-agora" style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
        {[
          { t: 'Antes', b: inicio, bg: '#E8EDF7', h: 'neutro' as const },
          { t: 'Agora', b: atual, bg: '#DDF5EA', h: 'feliz' as const },
        ].map((c) => (
          <View key={c.t} style={{ width: half, backgroundColor: c.bg, borderRadius: 26, alignItems: 'center', paddingTop: 6, paddingBottom: 14 }}>
            <Avatar peso={c.b.peso} mg={c.b.mg} width={half - 12} humor={c.h} />
            <Text style={{ ...F.k, fontSize: 17, color: T.ink }}>{c.t}</Text>
            <Text style={{ ...F.b, fontSize: 13, color: T.sub }}>
              {fmt1(c.b.peso)} kg · {fmt1(c.b.mg)}% MG
            </Text>
          </View>
        ))}
      </View>
      {(Math.abs(dP) > 0.05 || Math.abs(dM) > 0.05) && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 12 }}>
          {chip(`${sign(dP)} kg`, dP <= 0, 'delta-peso')}
          {chip(`${sign(dM)} pp MG`, dM <= 0, 'delta-mg')}
        </View>
      )}

      <Card style={{ marginTop: 14, paddingVertical: 12 }}>
        <Num id="peso" label="Peso" value={peso} set={setPeso} step={0.1} unit="kg" cor={T.coral} />
        <View style={{ height: 1, backgroundColor: T.line }} />
        <Num id="mg" label="Massa gorda" value={mg} set={setMg} step={0.5} unit="%" cor={T.sun} />
        <View style={{ marginTop: 10, marginBottom: 4 }}>
          <BlackBtn testID="guardar" label="Guardar registo" play={false} onPress={() => dispatch({ type: 'ADD_BIO', peso, mg })} />
        </View>
      </Card>

      <ForcaHabito valor={foco} historico={s.historico} W={W - 36} />

      <Card style={{ marginTop: 14 }} testID="ano">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={st.label}>O meu ano</Text>
          <View style={{ backgroundColor: '#DDF7EC', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ ...F.k, fontSize: 12.5, color: '#0E8F62' }}>
              {total} {total === 1 ? 'dia bom' : 'dias bons'}
            </Text>
          </View>
        </View>
        <Ano W={W - 36} />
        <Text style={{ ...F.b, fontSize: 12, color: T.sub, marginTop: 10 }}>Toca num dia para o marcar como consistente.</Text>
      </Card>
    </ScrollView>
  );
}
