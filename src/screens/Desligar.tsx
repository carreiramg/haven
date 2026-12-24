import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BellOff, ChevronDown, ChevronUp } from 'lucide-react-native';
import { Avatar } from '../Avatar';
import { SceneFull } from '../Scene';
import { useHaven } from '../store';
import { F, T } from '../theme';
import { vidro } from '../ui';
import { NotaPausa } from './Foco';

const PASSOS = {
  noite: [
    'Definições › Concentração › Dormir.',
    'Em "Pessoas" e "Apps", escolhe só quem pode interromper (ex.: família).',
    'Em "Definir horário", põe a tua hora de deitar e de acordar: liga-se sozinho todas as noites.',
  ],
  casa: [
    'Definições › Concentração › + › Pessoal (ou "Em casa").',
    'Escolhe as apps que ficam caladas (trabalho, e-mail, redes sociais).',
    'Atalhos › Automação › + › Chegar › Casa › "Definir Concentração: Pessoal". Liga-se sozinho quando chegas a casa.',
  ],
};

/** Ecrã calmo enquanto o utilizador está desligado (noite ou em casa). */
export default function Desligar() {
  const { s, dispatch, atual } = useHaven();
  const d = s.desligar!;
  const noite = d.modo === 'noite';
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [now, setNow] = useState(Date.now());
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);
  const min = Math.max(0, Math.round((now - d.since) / 60000));
  const hora = new Date(now).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  const desde = new Date(d.since).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  const fg = noite ? '#FFFFFF' : T.ink;
  const sub = noite ? 'rgba(255,255,255,0.75)' : T.sub;
  return (
    <View testID="desligar-ativo" style={{ flex: 1, backgroundColor: noite ? '#1C1F45' : '#CFC6E6' }}>
      {/* cenário em ecrã inteiro: quarto noturno ou casa */}
      <SceneFull cena={noite ? 'noite' : 'casa'} id="desl" chao={insets.bottom + (ajuda ? 390 : 280)} />
      <View style={{ position: 'absolute', top: insets.top + 14, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, zIndex: 2, ...vidro(noite) }}>
        <NotaPausa escuro={noite} />
      </View>
      <View style={{ position: 'absolute', bottom: insets.bottom + (ajuda ? 380 : 270), alignSelf: 'center', zIndex: 1 }}>
        <Avatar peso={atual.peso} mg={atual.mg} modo={noite ? 'dormir' : 'relax'} acento={noite ? '#6C63D9' : '#FF8FA3'} width={Math.min(width * 0.62, height * 0.3)} />
      </View>
      <ScrollView style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 16, maxHeight: height * 0.6, borderRadius: 28, zIndex: 2, ...vidro(noite) }} contentContainerStyle={{ padding: 20, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <Text testID="relogio" style={{ ...F.k, fontSize: 46, color: fg, letterSpacing: -2 }}>
            {hora}
          </Text>
          <Text style={{ ...F.x, fontSize: 13, color: sub }}>
            {noite ? 'Modo de descanso' : 'Em casa'} · desde {desde}
          </Text>
        </View>
        <Text style={{ ...F.k, fontSize: 20, color: fg }}>{noite ? 'Boa noite. O telemóvel também dorme.' : 'Estás em casa. O trabalho fica lá fora.'}</Text>
        <Text style={{ ...F.b, fontSize: 14, color: sub }}>{min} min desligado · conta para a tua força do hábito.</Text>
        <Pressable testID="ajuda-notificacoes" onPress={() => setAjuda((a) => !a)} style={{ backgroundColor: noite ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)', borderRadius: 18, padding: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <BellOff size={18} color={fg} />
            <Text style={{ ...F.x, fontSize: 14.5, color: fg, flex: 1 }}>Silenciar mesmo o iPhone</Text>
            {ajuda ? <ChevronUp size={18} color={fg} /> : <ChevronDown size={18} color={fg} />}
          </View>
          {ajuda &&
            PASSOS[d.modo].map((p, i) => (
              <Text key={i} style={{ ...F.b, fontSize: 13.5, color: sub, marginTop: 8, lineHeight: 19 }}>
                {i + 1}. {p}
              </Text>
            ))}
        </Pressable>
        <Pressable testID="ligar" onPress={() => dispatch({ type: 'LIGAR' })} style={({ pressed }) => ({ height: 54, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: noite ? '#FFFFFF' : T.ink, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <Text style={{ ...F.k, fontSize: 17, color: noite ? T.ink : '#FFFFFF' }}>Ligar de novo</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
