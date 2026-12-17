import React, { useMemo } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { Tipo } from './store';

export type Humor = 'feliz' | 'neutro' | 'cansado';
/** idle: em pé · trabalho: à secretária · treino: halteres · zen: meditação · relax: em casa com chá · dormir: na cama */
export type Pose = 'idle' | 'trabalho' | 'treino' | 'zen' | 'relax' | 'dormir';

export interface AvatarProps {
  peso: number;
  mg: number;
  modo?: Pose;
  tipo?: Tipo;
  humor?: Humor;
  width: number;
  /** cor do círculo de fundo; omitir quando o avatar está num cenário */
  fundo?: string;
  /** cor de destaque (post-its, caneca, halteres, cobertor) */
  acento?: string;
  testID?: string;
}

const INK = '#1A1A1A';
const SKIN = '#FFD6BC';
const SKIN_SH = '#F4B896';
const TEE = '#FF8A5C';
const PANTS = '#2E3A87';
const HAIR = '#2A211C';
const W = 200;
const H = 240;

/** Fator de silhueta 0 (magro) → 1 (redondo), a partir do peso e da % de massa gorda. */
export const fatorCorpo = (peso: number, mg: number) => Math.max(0, Math.min(1, 0.5 * ((peso - 60) / 40) + 0.5 * ((mg - 8) / 24)));

export function Avatar({ peso, mg, modo = 'idle', tipo = 'deep', humor = 'feliz', width, fundo, acento = '#7B5CFA', testID }: AvatarProps) {
  const nodes = useMemo(() => draw(fatorCorpo(peso, mg), modo, tipo, humor, fundo, acento), [peso, mg, modo, tipo, humor, fundo, acento]);
  return (
    <Svg testID={testID} width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}>
      {nodes}
    </Svg>
  );
}

function star(x: number, y: number, r: number, fill: string, key: string) {
  return <Path key={key} d={`M${x},${y - r * 1.8} Q${x},${y} ${x + r * 1.8},${y} Q${x},${y} ${x},${y + r * 1.8} Q${x},${y} ${x - r * 1.8},${y} Q${x},${y} ${x},${y - r * 1.8} Z`} fill={fill} />;
}

function draw(k: number, modo: Pose, tipo: Tipo, humor: Humor, fundo: string | undefined, acento: string) {
  const out: React.ReactNode[] = [];
  let n = 0;
  const key = () => `a${n++}`;
  const st = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const cx = 100;
  const seated = modo === 'zen' || modo === 'relax';
  const tired = humor === 'cansado' && modo === 'idle';
  const oy = seated ? 22 : tired ? 6 : 0; // sentado: tronco mais baixo; cansado: postura caída
  const hy = 72 + oy;
  const hrx = 42 + 9 * k;
  const hry = 42 + 3 * k;
  const sh = 20 + 12 * k;
  const wb = 21 + 36 * k;
  const top = 116 + oy;
  const bottom = 200 + (seated ? 14 : 0);
  const aw = 10 + 10 * k;
  const lw = 16 + 9 * k;

  if (fundo) out.push(<Circle key={key()} cx={cx} cy={128} r={92} fill={fundo} />);

  // ── a dormir: cama, almofada, cabeça e cobertor ──
  if (modo === 'dormir') {
    out.push(<Rect key={key()} x={14} y={150} width={172} height={58} rx={12} fill="#8A6A4F" {...st} />);
    out.push(<Rect key={key()} x={18} y={214} width={10} height={14} rx={3} fill="#6E523C" />);
    out.push(<Rect key={key()} x={172} y={214} width={10} height={14} rx={3} fill="#6E523C" />);
    out.push(<Rect key={key()} x={10} y={92} width={26} height={110} rx={10} fill="#A07C5D" {...st} />);
    out.push(<Ellipse key={key()} cx={74} cy={132} rx={46} ry={22} fill="#FFFFFF" {...st} />);
    const head: React.ReactNode[] = [];
    head.push(<Ellipse key={key()} cx={74} cy={112} rx={36 + 6 * k} ry={33 + 2 * k} fill={SKIN} {...st} />);
    head.push(<Path key={key()} d={`M${40 - 4 * k},110 C${40 - 4 * k},70 ${108 + 4 * k},70 ${108 + 4 * k},110 C${98},94 ${82},90 ${74},96 C${64},90 ${50},94 ${40 - 4 * k},110 Z`} fill={HAIR} />);
    [-1, 1].forEach((s) => head.push(<Path key={key()} d={`M${74 + s * 13 - 5},118 Q${74 + s * 13},122 ${74 + s * 13 + 5},118`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />));
    [-1, 1].forEach((s) => head.push(<Ellipse key={key()} cx={74 + s * 22} cy={128} rx={6} ry={4} fill="#FF8FA3" opacity={0.5} />));
    head.push(<Path key={key()} d="M70,134 Q74,137 78,134" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />);
    out.push(<G key={key()} transform="rotate(-8 74 112)">{head}</G>);
    out.push(<Path key={key()} d={`M44,${146 - 6 * k} C90,${126 - 12 * k} 160,${130 - 10 * k} 184,${146 - 4 * k} L186,206 L42,206 Z`} fill={acento} {...st} />);
    [0, 1, 2].forEach((i) => out.push(<Path key={key()} d={`M${70 + i * 38},${150 - 6 * k} l8,46`} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} strokeLinecap="round" />));
    out.push(<SvgText key={key()} x={120} y={88} fontSize={20} fontWeight="800" fill="#B9A8FF">z</SvgText>);
    out.push(<SvgText key={key()} x={136} y={70} fontSize={15} fontWeight="800" fill="#B9A8FF">z</SvgText>);
    out.push(<SvgText key={key()} x={149} y={56} fontSize={11} fontWeight="800" fill="#B9A8FF">z</SvgText>);
    return out;
  }

  if (humor === 'feliz' && modo === 'idle') {
    [[34, 52, 7], [166, 40, 5], [172, 118, 6], [26, 128, 4]].forEach(([x, y, r]) => out.push(star(x, y, r, '#FFC43D', key())));
  }
  out.push(<Ellipse key={key()} cx={cx} cy={226} rx={(seated ? 66 : 50) + 14 * k} ry={6} fill={INK} opacity={0.12} />);
  if (modo === 'trabalho' && tipo === 'projeto') {
    out.push(<Rect key={key()} x={22} y={40} width={22} height={22} rx={2} fill="#FBE38E" transform="rotate(-6 33 51)" />);
    out.push(<Rect key={key()} x={154} y={34} width={22} height={22} rx={2} fill="#BFE3F6" transform="rotate(5 165 45)" />);
  }
  if (modo === 'zen') {
    out.push(<Ellipse key={key()} cx={cx} cy={222} rx={74 + 10 * k} ry={12} fill={acento} {...st} />);
  }

  // ── pernas ──
  if (seated) {
    out.push(<Ellipse key={key()} cx={cx} cy={208} rx={52 + 14 * k} ry={15 + 3 * k} fill={PANTS} {...st} />);
    [-1, 1].forEach((s) => out.push(<Ellipse key={key()} cx={cx + s * (30 + 6 * k)} cy={214} rx={11} ry={7} fill={SKIN} {...st} />));
  } else {
    [-1, 1].forEach((s) => {
      const x = cx + s * (11 + 7 * k) + (modo === 'treino' ? s * 4 : 0);
      out.push(<Rect key={key()} x={x - lw / 2} y={186} width={lw} height={32} rx={lw / 2} fill={PANTS} {...st} />);
      out.push(<Ellipse key={key()} cx={x + s * 3} cy={221} rx={12 + 2 * k} ry={6.5} fill={INK} />);
      out.push(<Path key={key()} d={`M${x + s * 3 - 9},224 Q${x + s * 3},227 ${x + s * 3 + 9},224`} stroke="#FFFFFF" strokeWidth={1.6} fill="none" strokeLinecap="round" />);
    });
  }

  // braço com cotovelo: ombro → cotovelo → mão
  const limb = (pts: [number, number][], sleeve = true) => {
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
    out.push(<Path key={key()} d={d} stroke={INK} strokeWidth={aw + 4.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />);
    out.push(<Path key={key()} d={d} stroke={SKIN} strokeWidth={aw} strokeLinecap="round" strokeLinejoin="round" fill="none" />);
    if (sleeve) {
      const [a, b] = pts;
      out.push(<Line key={key()} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * 0.45} y2={a[1] + (b[1] - a[1]) * 0.45} stroke={TEE} strokeWidth={aw + 1} strokeLinecap="round" />);
    }
  };
  const hand = (x: number, y: number) => out.push(<Circle key={key()} cx={x} cy={y} r={aw / 2 + 1.5} fill={SKIN} {...st} />);
  const shoulder = (s: number): [number, number] => [cx + s * (sh - 2), top + 10];

  if (modo === 'trabalho') [-1, 1].forEach((s) => limb([shoulder(s), [cx + s * 28, 168]]));

  // treino: braços desenhados por baixo do tronco, numa curva suave ombro → cotovelo → mão
  const treinoMao = (s: number): [number, number] => [cx + s * (sh + 21 + 7 * k), top + 10];
  if (modo === 'treino') {
    [-1, 1].forEach((s) => {
      const [sx, sy] = shoulder(s);
      const el: [number, number] = [cx + s * (sh + 25 + 8 * k), top + 44];
      const hd = treinoMao(s);
      const d = `M${sx},${sy + 4} Q${el[0] + s * 2},${sy + 14} ${el[0]},${el[1]} Q${el[0] + s * 3},${(el[1] + hd[1]) / 2} ${hd[0]},${hd[1]}`;
      out.push(<Path key={key()} d={d} stroke={INK} strokeWidth={aw + 4.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />);
      out.push(<Path key={key()} d={d} stroke={SKIN} strokeWidth={aw} strokeLinecap="round" strokeLinejoin="round" fill="none" />);
    });
  }

  // ── tronco ──
  const body = `M${cx - sh},${top} C${cx - wb - 2},${top + 10} ${cx - wb - 5},${bottom - 22 - 16} ${cx - wb + 6},${bottom - 2} Q${cx},${bottom + 8} ${cx + wb - 6},${bottom - 2} C${cx + wb + 5},${bottom - 22 - 16} ${cx + wb + 2},${top + 10} ${cx + sh},${top} Q${cx},${top - 8} ${cx - sh},${top} Z`;
  out.push(<Path key={key()} d={body} fill={TEE} {...st} />);
  out.push(<Path key={key()} d={`M${cx - 12},${top - 3} Q${cx},${top + 8} ${cx + 12},${top - 3}`} stroke={INK} strokeWidth={2} fill="none" strokeLinecap="round" />);
  if (k > 0.45) out.push(<Path key={key()} d={`M${cx - wb * 0.55},${bottom - 18} Q${cx},${bottom - 6} ${cx + wb * 0.55},${bottom - 18}`} stroke="#E2633A" strokeWidth={2} fill="none" strokeLinecap="round" />);

  if (modo === 'idle') {
    if (tired) {
      limb([shoulder(1), [cx + wb + 6, 176]]);
      limb([shoulder(-1), [cx - 12, 152]]);
      out.push(<Circle key={key()} cx={cx - 8} cy={146} r={18} fill="#9FD3F0" opacity={0.3} />);
      out.push(<Rect key={key()} x={cx - 16} y={132} width={17} height={28} rx={4} fill={INK} />);
      out.push(<Rect key={key()} x={cx - 14} y={135} width={13} height={21} rx={2.5} fill="#9FD3F0" />);
      hand(cx - 12, 150);
      hand(cx + wb + 6, 178);
    } else
      [-1, 1].forEach((s) => {
        limb([shoulder(s), [cx + s * (wb + 6), 176]]);
        hand(cx + s * (wb + 6), 178);
      });
  }
  if (modo === 'treino') {
    // depois do tronco: mangas arredondadas por cima do ombro, halteres e mãos
    [-1, 1].forEach((s) => {
      // manga curta: só o contorno exterior, para o ombro ligar ao braço sem "bolha"
      const [sx, sy] = shoulder(s);
      const mx = sx + s * (aw / 2 + 4);
      out.push(<Path key={key()} d={`M${sx - s * 4},${sy - 3} Q${mx + s * 3},${sy - 2} ${mx},${sy + 14} L${sx - s * 2},${sy + 16} Z`} fill={TEE} />);
      out.push(<Path key={key()} d={`M${sx - s * 4},${sy - 3} Q${mx + s * 3},${sy - 2} ${mx},${sy + 14}`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />);
            const hd = treinoMao(s);
      // haltere na vertical, na linha do antebraço (não choca com o ombro nem com a cara)
      out.push(<Rect key={key()} x={hd[0] - 3} y={hd[1] - 17} width={6} height={34} rx={3} fill="#6B7280" {...st} strokeWidth={1.8} />);
      [-1, 1].forEach((t) => out.push(<Rect key={key()} x={hd[0] - 11} y={hd[1] + t * 16 - 5} width={22} height={10} rx={3} fill={acento} {...st} strokeWidth={2} />));
      hand(hd[0], hd[1]);
    });
  }
  if (modo === 'zen') {
    [-1, 1].forEach((s) => {
      const kn: [number, number] = [cx + s * (wb + 14), top + 78];
      limb([shoulder(s), [cx + s * (wb + 8), top + 48], kn]);
      hand(kn[0], kn[1]);
      out.push(<Circle key={key()} cx={kn[0]} cy={kn[1]} r={2.5} fill={INK} />);
    });
  }
  if (modo === 'relax') {
    [-1, 1].forEach((s) => limb([shoulder(s), [cx + s * (wb + 2), top + 50], [cx + s * 12, top + 44]]));
    out.push(<Rect key={key()} x={cx - 13} y={top + 26} width={26} height={28} rx={6} fill={acento} {...st} />);
    out.push(<Path key={key()} d={`M${cx + 13},${top + 32} q10,2 0,14`} stroke={INK} strokeWidth={2.4} fill="none" />);
    out.push(<Path key={key()} d={`M${cx - 5},${top + 18} q-4,-6 0,-12 M${cx + 5},${top + 18} q-4,-6 0,-12`} stroke="#FFFFFF" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.85} />);
    [-1, 1].forEach((s) => hand(cx + s * 14, top + 44));
  }

  // ── cabeça ──
  const head: React.ReactNode[] = [];
  [-1, 1].forEach((s) => head.push(<Circle key={key()} cx={cx + s * (hrx - 2)} cy={hy + 6} r={8} fill={SKIN} {...st} />));
  head.push(<Ellipse key={key()} cx={cx} cy={hy} rx={hrx} ry={hry} fill={SKIN} {...st} />);
  if (k > 0.6) head.push(<Path key={key()} d={`M${cx - 16},${hy + hry - 2} Q${cx},${hy + hry + 6} ${cx + 16},${hy + hry - 2}`} stroke={SKIN_SH} strokeWidth={2.4} fill="none" strokeLinecap="round" />);
  head.push(<Path key={key()} d={`M${cx - hrx + 1},${hy - 2} C${cx - hrx - 2},${hy - hry - 12} ${cx + hrx + 2},${hy - hry - 12} ${cx + hrx - 1},${hy - 2} C${cx + hrx - 12},${hy - 22} ${cx + 14},${hy - 30} ${cx},${hy - 22} C${cx - 14},${hy - 30} ${cx - hrx + 12},${hy - 22} ${cx - hrx + 1},${hy - 2} Z`} fill={HAIR} />);
  head.push(<Path key={key()} d={`M${cx + 4},${hy - hry - 2} q8,-10 16,-6`} stroke={HAIR} strokeWidth={4} fill="none" strokeLinecap="round" />);
  head.push(<Path key={key()} d={`M${cx - 22},${hy - hry + 6} q10,-7 22,-6`} stroke="#6B5A50" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />);
  if (modo === 'treino') head.push(<Rect key={key()} x={cx - hrx + 2} y={hy - 22} width={2 * hrx - 4} height={8} rx={4} fill={acento} />);

  const ey = hy + 8;
  const closed = modo === 'zen' || modo === 'relax';
  [-1, 1].forEach((s) => {
    const ex = cx + s * 17;
    if (modo === 'trabalho') {
      head.push(<Path key={key()} d={`M${ex - 6},${ey + 2} Q${ex},${ey + 6} ${ex + 6},${ey + 2}`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />);
      head.push(<Path key={key()} d={`M${ex - 7 * s},${ey - 10} L${ex + 6 * s},${ey - 8}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />);
    } else if (closed) {
      head.push(<Path key={key()} d={modo === 'relax' ? `M${ex - 6},${ey + 2} Q${ex},${ey - 4} ${ex + 6},${ey + 2}` : `M${ex - 6},${ey} Q${ex},${ey + 5} ${ex + 6},${ey}`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />);
    } else if (tired) {
      head.push(<Ellipse key={key()} cx={ex} cy={ey + 2} rx={4} ry={3} fill={INK} />);
      head.push(<Line key={key()} x1={ex - 7} y1={ey} x2={ex + 7} y2={ey} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />);
      head.push(<Path key={key()} d={`M${ex - 6},${ey + 8} Q${ex},${ey + 11} ${ex + 6},${ey + 8}`} stroke="#A98BC8" strokeWidth={2} fill="none" strokeLinecap="round" />);
      head.push(<Path key={key()} d={`M${ex - 7 * s},${ey - 9} L${ex + 6 * s},${ey - 12}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />);
    } else {
      head.push(<Ellipse key={key()} cx={ex} cy={ey} rx={4.6} ry={5.6} fill={INK} />);
      head.push(<Circle key={key()} cx={ex + 1.6} cy={ey - 2} r={1.7} fill="#FFFFFF" />);
      if (modo === 'treino') head.push(<Path key={key()} d={`M${ex - 7 * s},${ey - 11} L${ex + 6 * s},${ey - 8}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />);
    }
    if (!tired) head.push(<Ellipse key={key()} cx={cx + s * 28} cy={ey + 12} rx={7} ry={4.5} fill="#FF8FA3" opacity={0.5} />);
  });
  const my = hy + 26;
  if (modo === 'trabalho') head.push(<Line key={key()} x1={cx - 5} y1={my} x2={cx + 5} y2={my} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />);
  else if (modo === 'treino') head.push(<Path key={key()} d={`M${cx - 8},${my - 2} L${cx + 8},${my - 2} Q${cx},${my + 6} ${cx - 8},${my - 2} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />);
  else if (tired) head.push(<Path key={key()} d={`M${cx - 8},${my + 2} q4,-4 8,0 q4,4 8,0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />);
  else if (closed) head.push(<Path key={key()} d={`M${cx - 6},${my} Q${cx},${my + 5} ${cx + 6},${my}`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />);
  else if (humor === 'feliz') head.push(<Path key={key()} d={`M${cx - 9},${my - 2} Q${cx},${my + 9} ${cx + 9},${my - 2} Z`} fill="#F2545B" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />);
  else head.push(<Path key={key()} d={`M${cx - 6},${my} Q${cx},${my + 4} ${cx + 6},${my}`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />);

  if (modo === 'trabalho' && tipo === 'reuniao') {
    head.push(<Path key={key()} d={`M${cx - hrx - 2},${hy + 2} C${cx - hrx},${hy - hry - 18} ${cx + hrx},${hy - hry - 18} ${cx + hrx + 2},${hy + 2}`} stroke={INK} strokeWidth={4} fill="none" />);
    [-1, 1].forEach((s) => head.push(<Rect key={key()} x={cx + s * (hrx + 1) - 7} y={hy - 4} width={14} height={20} rx={6} fill="#5B6B7F" {...st} />));
  }
  out.push(
    <G key={key()} transform={`rotate(${tired ? -5 : 0} ${cx} ${hy + 30})`}>
      {head}
    </G>,
  );
  if (tired) {
    out.push(<SvgText key={key()} x={cx + hrx + 4} y={hy - hry + 2} fontSize={16} fontWeight="700" fill="#A98BC8">z</SvgText>);
    out.push(<Path key={key()} d={`M${cx - hrx + 6},${hy - 18} q-4,7 0,10 q4,-3 0,-10 Z`} fill="#8CC8EE" />);
  }
  if (modo === 'zen') [[30, 70, 5], [170, 60, 4], [160, 130, 3]].forEach(([x, y, r]) => out.push(star(x, y, r, '#FFFFFF', key())));

  // ── secretária ──
  if (modo === 'trabalho') {
    if (tipo === 'plan') {
      out.push(<Path key={key()} d={`M${cx - 44},176 L${cx + 36},176 L${cx + 46},162 L${cx - 34},162 Z`} fill="#FFFFFF" {...st} />);
      [0, 1, 2].forEach((i) => out.push(<Line key={key()} x1={cx - 30 + i * 2} y1={166 + i * 3.5} x2={cx + 30 + i * 2} y2={166 + i * 3.5} stroke="#C9D6E2" strokeWidth={1.6} />));
      out.push(<Line key={key()} x1={cx + 20} y1={172} x2={cx + 34} y2={150} stroke={acento} strokeWidth={4} strokeLinecap="round" />);
      hand(cx + 22, 170);
      hand(cx - 28, 170);
    } else {
      out.push(<Rect key={key()} x={cx - 40} y={124} width={80} height={54} rx={7} fill="#E4E8EE" {...st} />);
      out.push(<Circle key={key()} cx={cx} cy={150} r={5} fill="#FFFFFF" />);
      out.push(<Rect key={key()} x={cx + 14} y={132} width={14} height={10} rx={3} fill={acento} transform={`rotate(8 ${cx + 21} 137)`} />);
    }
    out.push(<Rect key={key()} x={14} y={176} width={172} height={9} rx={4.5} fill="#E8B777" {...st} />);
    [-1, 1].forEach((s) => out.push(<Line key={key()} x1={cx + s * 74} y1={186} x2={cx + s * 74} y2={224} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />));
    out.push(<Rect key={key()} x={150} y={160} width={16} height={16} rx={3} fill={acento} {...st} />);
    out.push(<Path key={key()} d="M157,156 q-2,-4 0,-7 M161,156 q-2,-4 0,-7" stroke="#FFFFFF" strokeWidth={1.6} fill="none" strokeLinecap="round" />);
  }
  return out;
}
