# HAVEN — instruções para o Claude

App de hábitos do Marco Carreira (treinador de triatlo, Leiria). Ele **não é programador**: explica tudo em português de Portugal, passo a passo, sem jargão. Faz tu o trabalho técnico.

## O que é
App mobile minimalista para registar o dia e fechar: % de foco/saúde mental, avatar fofo (silhueta muda com peso e %MG) em cenários que mudam com a atividade, copo de água (+250 ml até 2 L), blocos de foco (Trabalhar · Treinar · Zen), Modo Desligar (Noite / Em casa) e Progresso (antes vs. agora, grelha anual).
Trata o utilizador pelo nome ("Olá, Marco") e mostra frases curtas no balão do avatar (`src/mensagens.ts`).

## Stack
Expo SDK 58 · React Native + TypeScript · react-native-svg · AsyncStorage · lucide-react-native · fonte Nunito.
Sem Expo Router: a navegação é estado interno em `src/App.tsx` (2 separadores, Hoje e Progresso, + ecrãs de ecrã inteiro: boas-vindas, bloco a decorrer, modo casa/descanso).

| Ficheiro | Para quê |
|---|---|
| `src/App.tsx` | Arranque, fontes, navegação; BemVindo → Desligar → Foco ativo → separadores |
| `src/store.tsx` | Estado e regras (versão 5, migra 3 e 4) |
| `src/services/storage.ts` | Única camada que grava no dispositivo (AsyncStorage, sem servidor) |
| `src/services/habito.ts` | Força do hábito: % de foco elástica, fecho do dia, frases de incentivo |
| `src/services/screenTimeMock.ts` | Tempo de ecrã (mock, pronto para Screen Time API / UsageStatsManager) e `getWidgetSnapshot()` |
| `src/mensagens.ts` | Frases do balão, por prioridade |
| `src/Avatar.tsx` | Avatar SVG e poses: idle, trabalho, treino, zen, relax, dormir |
| `src/Scene.tsx` | Cenários: natureza, gym, secretaria, noite, casa. `SceneFull` = ecrã inteiro com o chão à altura do avatar |
| `src/services/focusAutomation.ts` | Interface para silenciar/bloquear (Android: Não Incomodar + UsageStatsManager; iOS: Screen Time + Focus Filters). Hoje é mock |
| `src/screens/Folhas.tsx` | Folhas que sobem de baixo: Quanto tempo?, Definições, pré-visualização do widget |
| `src/screens/*` | Hoje (ecrã inteiro), Foco (bloco a decorrer), Progresso, Desligar (casa/descanso), BemVindo |
| `src/ui.tsx`, `src/theme.ts` | Componentes e paleta (fundo neutro `#F3F5F9`, nada de laranja no fundo) |

## Comandos
- `npm install` · `npx tsc --noEmit` (tem de passar sem erros antes de qualquer commit)
- `npm run web` → http://localhost:8081
- `npm run build:web` → `web-teste/index.html` (app num só ficheiro, para testers)
- `node capture_screenshots.mjs` → `./screenshots/*.png` (390×844 @2x). Os estados de demonstração são injetados no localStorage pelo script; **não acrescentar botões de teste à app**.
- `npm run build:android` → APK de teste via EAS (precisa de login Expo)

## Depois de cada alteração
1. `npx tsc --noEmit`
2. `npm run build:web` e, se tiveres as ferramentas de artifacts do claude.ai, atualizar a página de teste do Marco: slug `5c9399c9-6a16-4e13-b3a2-62fba8eaa34a` (publish_files com `web-teste/index.html` como `index.html`).
3. Gerar screenshots se mudou algo visual e enviá-los ao Marco.
4. Commit em português, push para `main` (o GitHub Actions volta a gerar a versão web).

## Regras de produto
- Foco / Saúde mental = força do hábito (passa de dia para dia) + o dia de hoje (água até +6, cada bloco +8, desligado até +4, telemóvel acima de 2 h até −15). Entre 0 e 100.
- **Sem streaks que voltam a zero.** Um dia mau tira no máximo 15 pontos à força; ausências descem devagar. Mensagens sem culpa ("Consistência vale mais do que perfeição.").
- Fricção assimétrica: +250 ml e "Iniciar bloco" com 1 toque; parar um bloco abre a pausa consciente de 5 s ("Sair mesmo assim" só ativa no fim).
- Dia concluído: 2 L + 1 bloco concluído e Modo Noite (ou "Concluir o dia") → o Hoje mostra só "Está feito por hoje. Pousa o telemóvel."
- Hoje em ecrã inteiro, sem scroll, sem data nem textos de tempo: saudação (altura do dia + nome + objetivo), barra de foco, atalhos (fundo, widget, casa, descanso, definições), copo, 3 atividades e ▶ Iniciar. O tempo só se escolhe depois do ▶ (25/45/60/90/Livre).
- Fundos do Hoje: Quarto, Ginásio, Montanhas (escolher a atividade muda o fundo; o ícone 📍 alterna). À noite (21h–6h) os controlos ficam escuros.
- Blocos só contam se chegarem ao fim; parar não soma minutos. Durante o bloco a app fica presa no ecrã de foco.
- A app não consegue silenciar notificações do telemóvel: o Modo Desligar mostra os passos para a Concentração do iPhone.
- Design: muito espaço, cartões brancos, cor viva só onde comunica progresso, avatar e cenários coloridos.

## Expo Go / EAS Update
- `.github/workflows/update.yml` envia cada alteração para o ramo `preview` do EAS Update; o Marco abre no iPhone com a app Expo Go (conta carreiramgs-team › haven).
- `runtimeVersion` no app.json é `"exposdk:58.0.0"` (para o Expo Go). O `app.config.js` troca-a para `{"policy": "appVersion"}` só nas versões das lojas (EAS_BUILD_PROFILE=production).

## Google Play
- `.github/workflows/android-loja.yml` gera o .aab (perfil production) quando `store/android-loja.txt` muda: para uma versão nova, incrementa o número nesse ficheiro e faz push. O versionCode sobe sozinho (EAS, appVersionSource remote).
- Conta pessoal nova: teste fechado com 12 testadores durante 14 dias antes de pedir produção. A primeira submissão do .aab é feita à mão na Play Console.
- Textos da loja: `store/textos-loja.md`; política de privacidade: `store/privacidade.html`; ícone 512: `store/play-icon-512.png`.
