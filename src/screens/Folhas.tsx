import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Atividade, META_AGUA, useHaven } from '../store';
import { BlackBtn, Folha, Grad, MascotFace, Pill } from '../ui';
import { ATV_COR, F, fmtMin, T } from '../theme';

const TEMPOS: (number | null)[] = [25, 45, 60, 90, null];

/** Depois de ▶ Iniciar: escolhe quanto tempo e começa. */
export function FolhaTempo({ atividade, onClose }: { atividade: Atividade; onClose: () => void }) {
  const { dispatch } = useHaven();
  const [min, setMin] = useState<number | null>(25);
  const cor = ATV_COR[atividade].cor;
  return (
    <Folha testID="folha-tempo" onClose={onClose}>
      <Text style={{ ...F.k, fontSize: 24, color: T.ink }}>Quanto tempo?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, marginBottom: 22 }}>
        {TEMPOS.map((m) => (
          <Pill key={String(m)} testID={`tempo-${m ?? 'livre'}`} label={m ? `${m}m` : 'Livre'} on={min === m} color={cor} soft={T.track} onPress={() => setMin(m)} />
        ))}
      </View>
      <BlackBtn
        testID="comecar-bloco"
        label="Começar"
        onPress={() => {
          onClose();
          dispatch({ type: 'START', atividade, tipo: 'deep', min });
        }}
      />
    </Folha>
  );
}

/** Definições: nome e apagar dados. */
export function FolhaDefinicoes({ onClose }: { onClose: () => void }) {
  const { s, dispatch } = useHaven();
  const [nome, setNome] = useState(s.nome ?? '');
  const [apagar, setApagar] = useState(false);
  return (
    <Folha testID="definicoes" onClose={onClose}>
      <Text style={{ ...F.k, fontSize: 24, color: T.ink }}>Definições</Text>
      <Text style={{ ...F.x, fontSize: 14, color: T.sub, marginTop: 16, marginBottom: 6 }}>O teu nome</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          testID="def-nome"
          value={nome}
          onChangeText={setNome}
          maxLength={24}
          autoCapitalize="words"
          returnKeyType="done"
          style={{ ...F.x, flex: 1, fontSize: 17, color: T.ink, backgroundColor: T.track, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, outlineStyle: 'none' } as never}
        />
        <Pressable onPress={() => { dispatch({ type: 'SET_NOME', nome }); onClose(); }} style={{ backgroundColor: T.ink, borderRadius: 14, paddingHorizontal: 16, justifyContent: 'center' }}>
          <Text style={{ ...F.k, fontSize: 15, color: '#FFFFFF' }}>Guardar</Text>
        </Pressable>
      </View>
      <Text style={{ ...F.b, fontSize: 13, color: T.sub, marginTop: 18, lineHeight: 19 }}>
        Os teus dados ficam só neste telemóvel. Não há contas nem servidores.
      </Text>
      <Pressable testID="apagar-dados" onPress={() => (apagar ? (dispatch({ type: 'RESET' }), onClose()) : setApagar(true))} style={{ marginTop: 14, paddingVertical: 12 }}>
        <Text style={{ ...F.x, fontSize: 15, color: apagar ? '#D6452B' : T.sub }}>{apagar ? 'Toca outra vez para apagar tudo' : 'Apagar todos os dados'}</Text>
      </Pressable>
    </Folha>
  );
}

/** Pré-visualização limpa do widget do ecrã inicial. */
export function FolhaWidget({ onClose }: { onClose: () => void }) {
  const { s, foco, focoMinHoje, diaConcluido } = useHaven();
  return (
    <Folha testID="preview-widget" onClose={onClose}>
      <Text style={{ ...F.k, fontSize: 24, color: T.ink }}>O teu widget</Text>
      <Text style={{ ...F.b, fontSize: 14, color: T.sub, marginTop: 4, marginBottom: 18 }}>Assim fica no ecrã inicial do telemóvel.</Text>
      <View style={{ height: 162, borderRadius: 26, overflow: 'hidden', padding: 18, flexDirection: 'row', alignItems: 'center' }}>
        <Grad id="widgetGrad" colors={['#6F52F2', '#5B3BE0']} radius={26} vertical />
        <View style={{ flex: 1 }}>
          <Text style={{ ...F.b, fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>Força do hábito</Text>
          <Text style={{ ...F.k, fontSize: 40, color: '#FFFFFF', letterSpacing: -1 }}>{foco}%</Text>
          <Text style={{ ...F.x, fontSize: 13, color: 'rgba(255,255,255,0.9)' }}>
            {(s.waterMl / 1000).toLocaleString('pt-PT')} de {META_AGUA / 1000} L · {fmtMin(focoMinHoje)} de foco
          </Text>
        </View>
        <MascotFace size={96} sleeping={diaConcluido} />
      </View>
      <Text style={{ ...F.b, fontSize: 13, color: T.sub, marginTop: 14, lineHeight: 19 }}>
        Para já o widget está disponível na app do Claude (HAVEN Hidratar, Focus mode, Treino e Trabalho). Na versão final da HAVEN vem incluído na própria app.
      </Text>
    </Folha>
  );
}
