import React, { useState } from 'react';
import { Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../Avatar';
import { Scene } from '../Scene';
import { useHaven } from '../store';
import { BlackBtn } from '../ui';
import { F, T } from '../theme';

/** Primeira abertura: só pede o nome, para a app poder tratar a pessoa pelo nome. */
export default function BemVindo() {
  const { dispatch, atual } = useHaven();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [nome, setNome] = useState('');
  const ok = nome.trim().length > 0;
  return (
    <View testID="bem-vindo" style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <View style={{ height: Math.round(height * 0.52), overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' }}>
        <Scene cena="natureza" id="bv" />
        <View style={{ zIndex: 1, marginBottom: -6 }}>
          <Avatar peso={atual.peso} mg={atual.mg} width={220} humor="feliz" />
        </View>
      </View>
      <View style={{ flex: 1, padding: 24, paddingBottom: insets.bottom + 24, gap: 14 }}>
        <Text style={{ ...F.k, fontSize: 30, color: T.ink }}>Olá! Eu sou o teu HAVEN.</Text>
        <Text style={{ ...F.b, fontSize: 15, color: T.sub }}>Regista o dia num minuto e volta a viver. Como te chamas?</Text>
        <TextInput testID="nome" value={nome} onChangeText={setNome} placeholder="O teu nome" placeholderTextColor={T.faint} maxLength={24} autoFocus onSubmitEditing={() => ok && dispatch({ type: 'SET_NOME', nome })} style={{ ...F.x, fontSize: 18, color: T.ink, backgroundColor: T.track, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, outlineStyle: 'none' } as never} />
        <BlackBtn testID="comecar" label="Começar" play={false} onPress={() => ok && dispatch({ type: 'SET_NOME', nome })} />
      </View>
    </View>
  );
}
