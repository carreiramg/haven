import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type Cena = 'natureza' | 'gym' | 'secretaria' | 'noite' | 'casa';

/** Cenário ilustrado que preenche o pai; o avatar é desenhado por cima. */
export function Scene({ cena, id }: { cena: Cena; id: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
        {CENAS[cena](id)}
      </Svg>
    </View>
  );
}

const TOPO: Record<Cena, string> = { natureza: '#A9DCFF', gym: '#EEF3FA', secretaria: '#E8F1EC', noite: '#141B3C', casa: '#EDE9F7' };
const CHAO: Record<Cena, string> = { natureza: '#8FD39C', gym: '#3A4152', secretaria: '#D9B48A', noite: '#1C1F45', casa: '#CFC6E6' };
const LINHA_CHAO: Record<Cena, number> = { natureza: 258, gym: 238, secretaria: 238, noite: 238, casa: 238 };

/**
 * Cenário em ecrã inteiro, em qualquer altura de ecrã: o desenho fica à escala da largura,
 * com o chão à altura `chao` (px a contar de baixo, onde o avatar pisa); por cima continua a cor
 * do céu/parede e por baixo a cor do chão. Assim nada fica gigante nem cortado em ecrãs altos.
 */
export function SceneFull({ cena, id, chao }: { cena: Cena; id: string; chao: number }) {
  const { width } = useWindowDimensions();
  const W = Math.min(width, 480);
  const H = W * 1.05;
  const k = H / 300;
  const fundo = chao - (300 - LINHA_CHAO[cena]) * k;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: TOPO[cena] }]}>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.max(0, fundo) + 2, backgroundColor: CHAO[cena] }} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: fundo, height: H }}>
        <Svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
          {CENAS[cena](id)}
        </Svg>
      </View>
    </View>
  );
}

const grad = (id: string, a: string, b: string) => (
  <Defs>
    <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor={a} />
      <Stop offset="1" stopColor={b} />
    </LinearGradient>
  </Defs>
);

const pine = (x: number, y: number, s: number, c: string, k: string) => (
  <G key={k}>
    <Rect x={x - 2 * s} y={y - 6 * s} width={4 * s} height={8 * s} fill="#6B4F3A" />
    <Path d={`M${x},${y - 40 * s} L${x + 14 * s},${y - 14 * s} L${x + 8 * s},${y - 14 * s} L${x + 18 * s},${y - 4 * s} L${x - 18 * s},${y - 4 * s} L${x - 8 * s},${y - 14 * s} L${x - 14 * s},${y - 14 * s} Z`} fill={c} />
  </G>
);

const cloud = (x: number, y: number, s: number, k: string, c = '#FFFFFF', o = 0.9) => (
  <G key={k} opacity={o}>
    <Ellipse cx={x} cy={y} rx={22 * s} ry={9 * s} fill={c} />
    <Circle cx={x - 8 * s} cy={y - 6 * s} r={9 * s} fill={c} />
    <Circle cx={x + 6 * s} cy={y - 9 * s} r={12 * s} fill={c} />
  </G>
);

const books = (x: number, y: number, k: string, cores: string[]) => (
  <G key={k}>
    {cores.map((c, i) => (
      <Rect key={i} x={x + i * 9} y={y - (22 + (i % 3) * 4)} width={8} height={22 + (i % 3) * 4} rx={1.5} fill={c} />
    ))}
  </G>
);

const CENAS: Record<Cena, (id: string) => React.ReactNode> = {
  // Zen: montanhas ao amanhecer
  natureza: (id) => (
    <G>
      {grad(`${id}s`, '#A9DCFF', '#FFF2E2')}
      <Rect width={400} height={300} fill={`url(#${id}s)`} />
      <Circle cx={300} cy={92} r={46} fill="#FFE9A8" opacity={0.6} />
      <Circle cx={300} cy={92} r={30} fill="#FFD66B" />
      {cloud(84, 62, 1.2, 'c1')}
      {cloud(196, 40, 0.8, 'c2')}
      <Path d="M-10,210 L70,110 L120,160 L180,80 L260,170 L320,120 L410,200 L410,300 L-10,300 Z" fill="#A6BEE6" />
      <Path d="M180,80 L200,103 L188,100 L176,108 L166,97 Z M70,110 L86,130 L74,126 L62,132 Z" fill="#FFFFFF" />
      <Path d="M-10,230 L60,170 L140,215 L230,150 L320,205 L410,170 L410,300 L-10,300 Z" fill="#7FB0C9" />
      <Path d="M-10,250 C80,215 160,240 230,225 C300,210 350,235 410,225 L410,300 L-10,300 Z" fill="#6CC28A" />
      {[30, 62, 330, 362, 385].map((x, i) => pine(x, 248 + (i % 2) * 6, 0.9 + (i % 3) * 0.15, i % 2 ? '#2F8A5C' : '#3BA06A', `p${i}`))}
      <Path d="M-10,268 C100,254 300,262 410,256 L410,300 L-10,300 Z" fill="#8FD39C" />
      {[[110, 276, '#FF8FA3'], [150, 284, '#FFD66B'], [262, 280, '#FFFFFF'], [296, 288, '#FF8FA3']].map(([x, y, c], i) => (
        <Circle key={`f${i}`} cx={x as number} cy={y as number} r={3.5} fill={c as string} />
      ))}
    </G>
  ),
  // Treinar: ginásio luminoso
  gym: (id) => (
    <G>
      {grad(`${id}w`, '#EEF3FA', '#DCE5F1')}
      <Rect width={400} height={300} fill={`url(#${id}w)`} />
      <Rect x={0} y={96} width={400} height={14} fill="#FF6B4A" opacity={0.85} />
      <Rect x={150} y={22} width={100} height={70} rx={6} fill="#CFE9FF" stroke="#B5C6DA" strokeWidth={4} />
      <Path d="M150,58 L250,58 M200,22 L200,92" stroke="#B5C6DA" strokeWidth={4} />
      <Path d="M160,92 L120,250 L280,250 L240,92 Z" fill="#FFFFFF" opacity={0.25} />
      <Rect x={296} y={30} width={90} height={150} rx={8} fill="#E3F1FB" stroke="#AFC2D6" strokeWidth={4} />
      <Path d="M312,50 L340,40 M312,80 L366,56" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      <Rect x={18} y={120} width={96} height={8} rx={4} fill="#4B5563" />
      <Rect x={18} y={160} width={96} height={8} rx={4} fill="#4B5563" />
      {[0, 1, 2, 3].map((i) => (
        <G key={`d${i}`}>
          <Rect x={24 + i * 23} y={110} width={6} height={12} rx={2} fill="#7B5CFA" />
          <Rect x={34 + i * 23} y={114} width={8} height={4} fill="#9CA3AF" />
          <Rect x={24 + i * 23} y={150} width={6} height={12} rx={2} fill="#2F9BFF" />
          <Rect x={34 + i * 23} y={154} width={8} height={4} fill="#9CA3AF" />
        </G>
      ))}
      <Rect x={22} y={128} width={6} height={110} fill="#4B5563" />
      <Rect x={104} y={128} width={6} height={110} fill="#4B5563" />
      <Rect x={0} y={236} width={400} height={64} fill="#3A4152" />
      {[60, 140, 220, 300, 380].map((x) => (
        <Path key={x} d={`M${x},236 L${x - 30},300`} stroke="#4A5266" strokeWidth={3} />
      ))}
      <Circle cx={352} cy={222} r={14} fill="#FF6B4A" />
      <Path d="M344,210 Q352,196 360,210" stroke="#FF6B4A" strokeWidth={5} fill="none" />
      <Rect x={360} y={226} width={30} height={10} rx={5} fill="#2F9BFF" />
    </G>
  ),
  // Trabalhar: escritório calmo com janela
  secretaria: (id) => (
    <G>
      {grad(`${id}w`, '#E8F1EC', '#DCE9E2')}
      <Rect width={400} height={300} fill={`url(#${id}w)`} />
      {grad(`${id}c`, '#9ED4FF', '#DDF0FF')}
      <Rect x={250} y={28} width={120} height={110} rx={8} fill={`url(#${id}c)`} stroke="#FFFFFF" strokeWidth={8} />
      {cloud(292, 66, 0.7, 'c1')}
      <Path d="M258,134 L258,110 L276,110 L276,98 L294,98 L294,116 L312,116 L312,92 L330,92 L330,120 L346,120 L346,104 L362,104 L362,134 Z" fill="#8FB7D6" />
      <Path d="M310,28 L310,138 M250,84 L370,84" stroke="#FFFFFF" strokeWidth={5} />
      <Rect x={24} y={86} width={120} height={7} rx={3} fill="#C49A6C" />
      {books(30, 86, 'b1', ['#7B5CFA', '#FF6B4A', '#2F9BFF', '#1FC38A', '#FFC43D', '#FF8FA3'])}
      <Rect x={96} y={70} width={22} height={16} rx={4} fill="#FFFFFF" />
      <Ellipse cx={107} cy={64} rx={12} ry={9} fill="#5BBF7A" />
      <Rect x={24} y={140} width={120} height={7} rx={3} fill="#C49A6C" />
      {books(34, 140, 'b2', ['#2F9BFF', '#FFC43D', '#7B5CFA', '#1FC38A'])}
      <Rect x={160} y={36} width={64} height={46} rx={4} fill="#FFFFFF" />
      <Path d="M168,74 L186,52 L198,66 L206,58 L216,74 Z" fill="#7B5CFA" opacity={0.75} />
      <Circle cx={207} cy={48} r={5} fill="#FFC43D" />
      <Rect x={0} y={238} width={400} height={62} fill="#D9B48A" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Path key={i} d={`M0,${246 + i * 10} L400,${246 + i * 10}`} stroke="#C9A378" strokeWidth={1.5} />
      ))}
      <Rect x={352} y={196} width={26} height={42} rx={6} fill="#FFFFFF" />
      <Ellipse cx={360} cy={182} rx={14} ry={20} fill="#4FAF6E" />
      <Ellipse cx={374} cy={188} rx={10} ry={16} fill="#67C487" />
    </G>
  ),
  // Desligar à noite: quarto com lua
  noite: (id) => (
    <G>
      {grad(`${id}n`, '#141B3C', '#2E2C6B')}
      <Rect width={400} height={300} fill={`url(#${id}n)`} />
      <Rect x={130} y={24} width={140} height={110} rx={10} fill="#0E1430" stroke="#4B4A8A" strokeWidth={6} />
      <Circle cx={226} cy={64} r={20} fill="#FFE9A8" />
      <Circle cx={236} cy={58} r={18} fill="#0E1430" />
      {[[152, 46], [176, 92], [200, 40], [250, 108], [160, 112], [214, 100]].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 2.6} fill="#FFFFFF" opacity={0.9} />
      ))}
      <Path d="M120,18 Q110,80 126,146 L108,146 Q96,80 106,18 Z M280,18 Q290,80 274,146 L292,146 Q304,80 294,18 Z" fill="#5B4FB0" />
      {[[40, 40], [70, 120], [340, 60], [370, 130], [320, 30], [30, 170]].map(([x, y], i) => (
        <Circle key={`s${i}`} cx={x} cy={y} r={1.6} fill="#FFFFFF" opacity={0.7} />
      ))}
      <Circle cx={354} cy={200} r={34} fill="#FFD27A" opacity={0.18} />
      <Rect x={340} y={204} width={28} height={34} rx={4} fill="#4B4A8A" />
      <Path d="M336,206 L372,206 L364,184 L344,184 Z" fill="#FFD27A" />
      <Rect x={0} y={238} width={400} height={62} fill="#1C1F45" />
    </G>
  ),
  // Desligar em casa: sala acolhedora ao fim do dia
  casa: (id) => (
    <G>
      {grad(`${id}w`, '#EDE9F7', '#E1DCF1')}
      <Rect width={400} height={300} fill={`url(#${id}w)`} />
      {grad(`${id}d`, '#FFB8A3', '#B9A8FF')}
      <Rect x={262} y={30} width={110} height={96} rx={8} fill={`url(#${id}d)`} stroke="#FFFFFF" strokeWidth={7} />
      <Circle cx={318} cy={100} r={16} fill="#FFE9A8" />
      <Rect x={40} y={40} width={52} height={40} rx={4} fill="#FFFFFF" />
      <Path d="M46,74 L62,56 L72,66 L86,52 L86,74 Z" fill="#1FC38A" opacity={0.7} />
      <Rect x={104} y={52} width={36} height={46} rx={4} fill="#FFFFFF" />
      <Circle cx={122} cy={72} r={10} fill="#FF8FA3" opacity={0.7} />
      <Circle cx={36} cy={150} r={40} fill="#FFD27A" opacity={0.25} />
      <Path d="M22,140 L50,140 L44,118 L28,118 Z" fill="#FFD27A" />
      <Rect x={34} y={140} width={4} height={98} fill="#6B5A50" />
      <Rect x={60} y={150} width={280} height={80} rx={26} fill="#3FA7A0" />
      <Rect x={44} y={176} width={312} height={62} rx={22} fill="#4BB8B0" />
      <Rect x={0} y={238} width={400} height={62} fill="#CFC6E6" />
      <Ellipse cx={200} cy={272} rx={150} ry={18} fill="#B9AEDB" />
      <Rect x={358} y={204} width={22} height={34} rx={5} fill="#FFFFFF" />
      <Ellipse cx={369} cy={190} rx={13} ry={18} fill="#4FAF6E" />
    </G>
  ),
};
