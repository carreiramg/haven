import React, { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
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
  const [teclado, setTeclado] = useState(false);
  const ok = nome.trim().length > 0;
  const cenaH = Math.round(height * (teclado ? 0.24 : 0.5));
  const comecar = () => {
    if (!ok) return;
    Keyboard.dismiss();
    dispatch({ type: 'SET_NOME', nome });
  };

  // com o teclado aberto a cena encolhe, para o campo e o botão ficarem à vista
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setTeclado(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setTeclado(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      {/* tocar fora do campo fecha o teclado */}
      <Pressable testID="bem-vindo" onPress={Keyboard.dismiss} style={{ flex: 1 }} accessible={false}>
        <View style={{ height: cenaH, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' }}>
          <Scene cena="natureza" id="bv" />
          <View style={{ zIndex: 1, marginBottom: -6 }}>
            <Avatar peso={atual.peso} mg={atual.mg} width={teclado ? Math.min(110, cenaH / 1.3) : 220} humor="feliz" />
          </View>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingBottom: insets.bottom + 24, gap: 14 }}>
          <Text style={{ ...F.k, fontSize: 30, color: T.ink }}>Olá! Eu sou o teu HAVEN.</Text>
          <Text style={{ ...F.b, fontSize: 15, color: T.sub }}>Regista o dia num minuto e volta a viver. Como te chamas?</Text>
          <TextInput
            testID="nome"
            value={nome}
            onChangeText={setNome}
            placeholder="O teu nome"
            placeholderTextColor={T.faint}
            maxLength={24}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            blurOnSubmit
            onSubmitEditing={comecar}
            onFocus={() => setTeclado(true)}
            onBlur={() => setTeclado(false)}
            style={{ ...F.x, fontSize: 18, color: T.ink, backgroundColor: T.track, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, outlineStyle: 'none' } as never}
          />
          <BlackBtn testID="comecar" label="Começar" play={false} onPress={comecar} />
        </ScrollView>
      </Pressable>
    </KeyboardAvoidingView>
  );
}
