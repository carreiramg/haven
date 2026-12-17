import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { ClipPath, Defs, G, LinearGradient, Path, Rect, Stop, Circle } from 'react-native-svg';
import { Play, Sun, Timer, TrendingUp } from 'lucide-react-native';
import { META_AGUA, useHaven } from './store';
import { F, T } from './theme';

export const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: T.bg },
  content: { paddingHorizontal: 18, paddingBottom: 110 },
  h1: { ...F.k, fontSize: 30, color: T.ink, letterSpacing: -0.5 },
  sub: { ...F.m, fontSize: 14, color: T.sub },
  label: { ...F.x, fontSize: 14, color: T.ink },
});

/** Fundo em gradiente (SVG) que preenche o pai. */
export function Grad({ colors, radius = 0, id, vertical }: { colors: [string, string]; radius?: number; id: string; vertical?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2="1">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="1" stopColor={colors[1]} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export const Card = ({ children, style, testID }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; testID?: string }) => (
  <View testID={testID} style={[{ backgroundColor: T.card, borderRadius: 26, borderWidth: 1, borderColor: T.line, padding: 18 }, style as ViewStyle]}>
    {children}
  </View>
);

export function Pill({ label, on, onPress, testID, color = T.ink, soft = T.track, small }: { label: string; on: boolean; onPress: () => void; testID?: string; color?: string; soft?: string; small?: boolean }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: small ? 5 : 6, paddingHorizontal: small ? 11 : 14, paddingVertical: small ? 7 : 9, borderRadius: 99, backgroundColor: on ? color : soft, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: on ? '#FFFFFF' : color }} />
      <Text style={{ ...F.x, fontSize: small ? 13 : 14, color: on ? '#FFFFFF' : T.ink }}>{label}</Text>
    </Pressable>
  );
}

export function BlackBtn({ label, onPress, testID, play = true }: { label: string; onPress: () => void; testID?: string; play?: boolean }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={({ pressed }) => ({ height: 58, borderRadius: 20, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: T.ink, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      {play && (
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: T.sun, alignItems: 'center', justifyContent: 'center' }}>
          <Play size={13} color={T.ink} fill={T.ink} />
        </View>
      )}
      <Text style={{ ...F.k, fontSize: 17, color: '#FFFFFF' }}>{label}</Text>
    </Pressable>
  );
}

/** Copo de água interativo: cada toque +250 ml até encher nos 2 L. */
export function WaterGlass({ size = 80 }: { size?: number }) {
  const { s, dispatch } = useHaven();
  const scale = useRef(new Animated.Value(1)).current;
  const lvl = Math.min(1, s.waterMl / META_AGUA);
  const glass = 'M8,8 L88,8 L79,132 Q78,138 72,138 L24,138 Q18,138 17,132 Z';
  const top = 136 - lvl * 124;
  const tap = () => {
    Animated.sequence([Animated.timing(scale, { toValue: 0.9, duration: 80, useNativeDriver: false }), Animated.spring(scale, { toValue: 1, friction: 3, useNativeDriver: false })]).start();
    dispatch({ type: 'WATER' });
  };
  return (
    <Pressable testID="copo" onPress={tap} style={{ alignItems: 'center' }}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Svg width={size} height={(size * 144) / 96} viewBox="0 0 96 144">
          <Defs>
            <ClipPath id="copoClip">
              <Path d={glass} />
            </ClipPath>
            <LinearGradient id="agua" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={T.waterLight} />
              <Stop offset="1" stopColor={T.water} />
            </LinearGradient>
          </Defs>
          <Path d={glass} fill="#FFFFFF" />
          <G clipPath="url(#copoClip)">
            {lvl > 0 && (
              <>
                <Path d={`M0,${top + 5} Q12,${top - 3} 24,${top + 5} T48,${top + 5} T72,${top + 5} T96,${top + 5} L96,150 L0,150 Z`} fill="url(#agua)" />
                {[
                  [30, 0.75, 3.5],
                  [56, 0.55, 2.6],
                  [44, 0.88, 2.2],
                ].map(([x, f, r], i) => (lvl > 0.15 ? <Circle key={i} cx={x} cy={136 - f * lvl * 110} r={r} fill="#FFFFFF" opacity={0.55} /> : null))}
                <Rect x={20} y={top + 16} width={5} height={Math.max(0, 120 - top)} rx={2.5} fill="#FFFFFF" opacity={0.4} />
              </>
            )}
          </G>
          <Path d={glass} fill="none" stroke={T.ink} strokeWidth={3} strokeLinejoin="round" />
        </Svg>
      </Animated.View>
      <Text testID="agua-valor" style={{ ...F.k, fontSize: 20, color: T.ink, marginTop: 8 }}>
        {(s.waterMl / 1000).toLocaleString('pt-PT', { minimumFractionDigits: 2 })}
        <Text style={{ ...F.b, fontSize: 13, color: T.sub }}> / 2 L</Text>
      </Text>
      <View style={{ marginTop: 4, backgroundColor: s.waterMl >= META_AGUA ? T.mint : T.water, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 }}>
        <Text style={{ ...F.x, fontSize: 11.5, color: '#FFFFFF' }}>{s.waterMl >= META_AGUA ? 'Meta cumprida!' : '+250 ml'}</Text>
      </View>
    </Pressable>
  );
}

export type Tab = 'hoje' | 'foco' | 'progresso';
const TABS: { key: Tab; label: string; Icon: typeof Sun }[] = [
  { key: 'hoje', label: 'Hoje', Icon: Sun },
  { key: 'foco', label: 'Foco', Icon: Timer },
  { key: 'progresso', label: 'Progresso', Icon: TrendingUp },
];

export function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: T.line, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12) }}>
      {TABS.map(({ key, label, Icon }) => {
        const on = tab === key;
        return (
          <Pressable key={key} testID={`tab-${key}`} onPress={() => setTab(key)} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
            <View style={{ paddingHorizontal: 18, paddingVertical: 5, borderRadius: 99, backgroundColor: on ? '#EEE9FF' : 'transparent' }}>
              <Icon size={21} color={on ? T.violet : T.faint} strokeWidth={on ? 2.6 : 2} />
            </View>
            <Text style={{ ...(on ? F.k : F.b), fontSize: 12, color: on ? T.ink : T.faint }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toast() {
  const { s } = useHaven();
  if (!s.toast) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 24, right: 24, bottom: 100, alignItems: 'center' }}>
      <View testID="toast" style={{ backgroundColor: T.ink, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 16 }}>
        <Text style={{ ...F.x, fontSize: 14, color: '#FFFFFF' }}>{s.toast.text}</Text>
      </View>
    </View>
  );
}

/** Seletor segmentado (ex.: Trabalhar · Treinar · Zen), cada opção com a sua cor. */
export function Segmented<K extends string>({ items, value, onChange, testIDPrefix }: { items: { key: K; label: string; cor: string; Icon?: typeof Sun }[]; value: K; onChange: (k: K) => void; testIDPrefix: string }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: T.track, borderRadius: 18, padding: 4, gap: 4 }}>
      {items.map(({ key, label, cor, Icon }) => {
        const on = key === value;
        return (
          <Pressable key={key} testID={`${testIDPrefix}-${key}`} onPress={() => onChange(key)} style={{ flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 14, backgroundColor: on ? cor : 'transparent' }}>
            {Icon ? <Icon size={16} color={on ? '#FFFFFF' : cor} strokeWidth={2.6} /> : null}
            <Text style={{ ...F.k, fontSize: 14, color: on ? '#FFFFFF' : T.ink }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Balão de fala do avatar. */
export function Bubble({ text, testID }: { text: string; testID?: string }) {
  return (
    <View testID={testID} style={{ alignSelf: 'flex-start', maxWidth: 210 }}>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 2, borderColor: T.ink }}>
        <Text style={{ ...F.x, fontSize: 14, color: T.ink, lineHeight: 19 }}>{text}</Text>
      </View>
      <View style={{ marginLeft: 28, marginTop: -2, width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 11, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: T.ink }} />
    </View>
  );
}
