# HAVEN

App de hábitos minimalista: abres, registas o dia num minuto e voltas a viver.
Tem foco/saúde mental em %, um avatar que muda com o peso e a %MG em cenários que acompanham a atividade (escritório, ginásio, natureza), o copo de água, blocos de foco sem distrações, o Modo Desligar (Noite / Em casa) e o Progresso.

Base técnica: Expo SDK 58 · React Native + TypeScript · react-native-svg · AsyncStorage.

---

## 1. Abrir no teu PC (Windows)

1. Instala o **Node.js 22 LTS** em https://nodejs.org (botão LTS, instalar com tudo por defeito).
2. Abre a pasta `HAVEN` no Ambiente de trabalho. Clica na barra de endereço do Explorador, escreve `cmd` e carrega em Enter: abre uma janela preta já dentro da pasta.
3. Escreve `npm install` e espera que termine (1–3 min, só da primeira vez).
4. Escreve `npm run web`: a app abre no browser em http://localhost:8081.
5. Para a ver no iPhone: escreve `npm start`, instala a app **Expo Go** e lê o QR code com a câmara (o PC e o iPhone têm de estar no mesmo Wi-Fi).

## 2. Versão de teste por link (sem instalar nada)

`npm run build:web` cria `web-teste/index.html`: a app inteira num só ficheiro.
Os testers abrem o link no Safari ou no Chrome e fazem "Adicionar ao ecrã principal".
Os registos ficam no telemóvel de cada pessoa.

## 3. GitHub (trabalhar a partir de qualquer lado)

Com o código no GitHub, podes pedir alterações ao Claude a partir do telemóvel: ele abre o repositório, altera, testa e envia. O ficheiro `CLAUDE.md` tem as instruções do projeto para isso.
A cada envio para `main`, o GitHub Actions verifica o código e gera de novo a versão web. O ficheiro fica em Actions › execução › Artifacts › `haven-web`.

## 4. APK de Android (grátis)

1. Cria conta em https://expo.dev (grátis).
2. Em expo.dev › Account settings › **Access tokens** › Create, copia o token.
3. No GitHub: repositório › Settings › Secrets and variables › Actions › **New repository secret**, com o nome `EXPO_TOKEN` e o token como valor.
4. Em Actions › **Android (APK de teste)** › Run workflow. Ao fim de ~15 min, o link para instalar aparece em expo.dev › Builds.

## 5. iPhone (TestFlight)

Exige a conta Apple Developer (99 $/ano). Depois disso, `npm run build:ios` e o envio para o TestFlight fazem-se com o EAS. O Claude trata disto quando a conta existir.

---

## Estrutura

| Ficheiro | Conteúdo |
|---|---|
| `src/App.tsx` | Arranque, navegação (Hoje · Foco · Progresso) e ecrãs de ecrã inteiro |
| `src/screens/` | Hoje, Foco, Progresso, Desligar, BemVindo |
| `src/Avatar.tsx` · `src/Scene.tsx` | Avatar e cenários ilustrados (SVG) |
| `src/store.tsx` · `src/mensagens.ts` | Estado, regras e frases do avatar |
| `capture_screenshots.mjs` | Screenshots automáticos (Playwright) |
| `.github/workflows/` | Automação: versão web a cada envio; APK de Android à mão |
