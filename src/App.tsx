import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { Provider, useHaven } from './store';
import { Tab, TabBar, Toast } from './ui';
import { T } from './theme';
import Hoje from './screens/Hoje';
import Foco from './screens/Foco';
import Progresso from './screens/Progresso';
import Desligar from './screens/Desligar';
import BemVindo from './screens/BemVindo';

function Shell() {
  const { ready, s } = useHaven();
  const [tab, setTab] = useState<Tab>('hoje');
  if (!ready) return <View style={{ flex: 1, backgroundColor: T.bg }} />;
  // Ecrãs de ecrã inteiro, sem navegação: primeira abertura, modo desligar e bloco ativo (modo bloqueio).
  const full = !s.nome ? <BemVindo /> : s.desligar ? <Desligar /> : s.active ? <Foco /> : null;
  if (full)
    return (
      <View style={{ flex: 1, alignItems: 'center', backgroundColor: s.desligar?.modo === 'noite' ? '#1C1F45' : '#FFFFFF' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 480 }}>
          {full}
          <Toast />
        </View>
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: T.bg, alignItems: 'center' }}>
      {/* coluna com largura de telemóvel, centrada em ecrãs largos */}
      <View style={{ flex: 1, width: '100%', maxWidth: 480 }}>
        {tab === 'hoje' && <Hoje onStart={() => setTab('foco')} />}
        {tab === 'foco' && <Foco />}
        {tab === 'progresso' && <Progresso />}
        <TabBar tab={tab} setTab={setTab} />
        <Toast />
      </View>
    </View>
  );
}

/** Na web a Nunito vem do Google Fonts; no telemóvel vem embutida (expo-font). */
function useAppFonts() {
  const [native] = useFonts(Platform.OS === 'web' ? {} : { Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  useEffect(() => {
    if (Platform.OS !== 'web' || document.getElementById('nunito-css')) return;
    const l = document.createElement('link');
    l.id = 'nunito-css';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap';
    document.head.appendChild(l);
  }, []);
  return Platform.OS === 'web' ? true : native;
}

export default function App() {
  const loaded = useAppFonts();
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Provider>{loaded ? <Shell /> : <View style={{ flex: 1, backgroundColor: T.bg }} />}</Provider>
    </SafeAreaProvider>
  );
}
