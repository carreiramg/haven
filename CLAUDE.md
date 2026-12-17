# HAVEN — instruções para o Claude

App de hábitos do Marco Carreira (treinador de triatlo, Leiria). Ele **não é programador**: explica tudo em português de Portugal, passo a passo, sem jargão. Faz tu o trabalho técnico.

## O que é
App mobile minimalista para registar o dia e fechar: % de foco/saúde mental, avatar fofo (silhueta muda com peso e %MG) em cenários que mudam com a atividade, copo de água (+250 ml até 2 L), blocos de foco (Trabalhar · Treinar · Zen), Modo Desligar (Noite / Em casa) e Progresso (antes vs. agora, grelha anual).
Trata o utilizador pelo nome ("Olá, Marco") e mostra frases curtas no balão do avatar (`src/mensagens.ts`).

## Stack
Expo SDK 58 · React Native + TypeScript · react-native-svg · AsyncStorage · lucide-react-native · fonte Nunito.
Sem Expo Router: a navegação é estado interno em `src/App.tsx` (3 separadores + ecrãs de ecrã inteiro).

| Ficheiro | Para quê |
|---|---|
| `src/App.tsx` | Arranque, fontes, navegação; BemVindo → Desligar → Foco ativo → separadores |
| `src/store.tsx` | Estado, regras, gravação (`@haven/v3`, versão 4 com migração da 3) |
| `src/mensagens.ts` | Frases do balão, por prioridade |
| `src/Avatar.tsx` | Avatar SVG e poses: idle, trabalho, treino, zen, relax, dormir |
| `src/Scene.tsx` | Cenários: natureza, gym, secretaria, noite, casa |
| `src/screens/*` | Hoje, Foco, Progresso, Desligar, BemVindo |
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
- Foco = 70 + min(30, 0,4 × min de blocos concluídos + 0,05 × min desligado) − 0,3 × min de telemóvel acima de 2 h; entre 5 e 100.
- Blocos só contam se chegarem ao fim; parar não soma minutos. Durante o bloco a app fica presa no ecrã de foco.
- A app não consegue silenciar notificações do telemóvel: o Modo Desligar mostra os passos para a Concentração do iPhone.
- Design: muito espaço, cartões brancos, cor viva só onde comunica progresso, avatar e cenários coloridos.
