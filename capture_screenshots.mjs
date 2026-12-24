// HAVEN · captura automática dos screenshots (Playwright, 390×844 @2x)
//
// Uso:  node capture_screenshots.mjs
//   • Se já houver um servidor em http://localhost:8081 usa-o; caso contrário arranca
//     `npx expo start --web --port 8081` em background e encerra-o no fim.
//   • HAVEN_STATIC=1 → serve a build exportada (./dist, `npx expo export -p web`) na 8081.
//   • CHROME_PATH=/caminho/para/chrome se não quiseres usar o Chromium do Playwright
//     (para o instalar: npx playwright install chromium).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = 8081;
const URL = `http://localhost:${PORT}`;
const OUT = path.resolve('screenshots');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const alive = async () => {
  try {
    const r = await fetch(URL);
    return r.ok;
  } catch {
    return false;
  }
};

let server = null;
let staticServer = null;
if (!(await alive())) {
  if (process.env.HAVEN_STATIC) {
    const { startServer } = await import('./scripts/serve.mjs');
    staticServer = await startServer(PORT);
    console.log('• Build estática (./dist) servida em', URL);
  } else {
    console.log('• A arrancar o Expo Web na porta', PORT, '…');
    server = spawn('npx', ['expo', 'start', '--web', '--port', String(PORT)], {
      env: { ...process.env, CI: '1', BROWSER: 'none', EXPO_OFFLINE: process.env.EXPO_OFFLINE ?? '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
    });
    server.stdout.on('data', () => {});
    server.stderr.on('data', () => {});
    for (let i = 0; i < 120 && !(await alive()); i++) await new Promise((r) => setTimeout(r, 1000));
    if (!(await alive())) throw new Error('O servidor Expo não respondeu na porta ' + PORT);
    console.log('• Servidor pronto.');
  }
}

const stop = () => {
  if (server) {
    try {
      process.kill(-server.pid, 'SIGTERM');
    } catch {}
  }
  staticServer?.close();
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-PT' });
  // Fonte Nunito servida localmente (o Google Fonts pode não estar acessível neste ambiente)
  const fdir = 'node_modules/@expo-google-fonts/nunito';
  const css = [['500', '500Medium'], ['600', '600SemiBold'], ['700', '700Bold'], ['800', '800ExtraBold'], ['900', '900Black']]
    .map(([w, n]) => `@font-face{font-family:'Nunito';font-weight:${w};font-style:normal;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(fdir, n, `Nunito_${n}.ttf`)).toString('base64')}) format('truetype');}`)
    .join('\n');
  await ctx.route(/fonts\.googleapis\.com/, (r) => r.fulfill({ contentType: 'text/css', body: css }));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error('  ⚠ erro na página:', e.message));

  const tap = async (id, times = 1) => {
    for (let i = 0; i < times; i++) {
      await page.getByTestId(id).first().click();
      await page.waitForTimeout(220);
    }
  };
  const screen = (id, timeout = 20000) => page.waitForSelector(`[data-testid="${id}"]`, { timeout });
  const noToast = () => page.waitForSelector('[data-testid="toast"]', { state: 'detached', timeout: 6000 }).catch(() => {});
  const shot = async (name) => {
    await page.waitForTimeout(500);
    const file = path.join(OUT, name);
    await page.screenshot({ path: file });
    console.log('  ✓', path.relative(process.cwd(), file));
  };
  /** Prepara um estado de demonstração diretamente nos dados guardados (sem botões de teste na app). */
  const patch = async (fn, wait = 'screen-hoje') => {
    await page.evaluate((src) => {
      const KEY = '@haven/v3';
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      const day = (o) => { const d = new Date(); d.setDate(d.getDate() - o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
      const next = new Function('s', 'day', src)(s, day);
      next.lastSeen = next.lastSeen ?? Date.now();
      localStorage.setItem(KEY, JSON.stringify(next));
    }, `${fn}`.trim().replace(/^\([^)]*\)\s*=>\s*\{/, '').replace(/\}$/, ''));
    await page.reload();
    await screen(wait, 60000);
    await page.waitForTimeout(300);
  };
  const bloco = async (atv, nome) => {
    await tap('tab-hoje');
    await screen('screen-hoje');
    await tap(`atv-${atv}`);
    await tap('iniciar-bloco');
    await screen('foco-ativo');
    await page.waitForTimeout(2200);
    await shot(nome);
    await tap('parar');
    await noToast();
  };

  const hoje = (h, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d; };
  await page.clock.setFixedTime(hoje(10, 30)); // manhã: controlos claros

  // 01 — onboarding: campo do nome visível acima do teclado.
  // Na web não há teclado: encolhe-se a janela para a área que sobra acima do teclado do iPhone (336 pt)
  // e depois desenha-se o teclado por baixo (scripts/teclado.py).
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await screen('bem-vindo', 240000); // o 1.º bundle do Metro pode demorar
  await page.setViewportSize({ width: 390, height: 844 - 336 });
  await page.getByTestId('nome').click();
  await page.getByTestId('nome').fill('Marco');
  await page.waitForTimeout(600);
  const box = await page.getByTestId('nome').boundingBox();
  const btn = await page.getByTestId('comecar').boundingBox();
  if (!box || box.y + box.height > 508 || !btn || btn.y + btn.height > 508) throw new Error('campo ou botão tapados pelo teclado');
  await page.screenshot({ path: path.join(OUT, '_onboarding_acima.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTestId('nome').press('Enter'); // OK no teclado também entra na app
  await screen('screen-hoje');

  // dados de demonstração: corpo a evoluir, dias bons e alguma água
  await patch((s, day) => {
    const now = Date.now();
    s.bio = [[85, 24], [81.6, 21], [77.9, 18.2], [74.3, 15.6], [72.4, 14.1]].map(([peso, mg], i) => ({ id: 'w' + i, ts: now - (4 - i) * 21 * 864e5, peso, mg }));
    const extra = [];
    for (let i = 1; i < 300; i++) if ((i * 7) % 10 < 6) extra.push(day(i));
    s.marked = extra;
    s.forca = 66;
    s.waterMl = 750;
    s.fundo = 'casa';
    return s;
  });

  // 02 — Hoje em ecrã inteiro, Trabalhar: sem data, sem "trabalho efetivo", sem subcategorias
  await tap('atv-trabalhar');
  const texto = await page.evaluate(() => document.body.innerText);
  for (const proibido of ['Trabalho efetivo', 'Deep work', 'Planeamento', 'Reunião', 'dezembro', 'janeiro', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'])
    if (texto.includes(proibido)) throw new Error(`O ecrã Hoje ainda mostra "${proibido}"`);
  for (const id of ['abrir-definicoes', 'atv-trabalhar', 'atv-treinar', 'atv-zen', 'iniciar-bloco']) {
    const b = await page.getByTestId(id).first().boundingBox();
    if (!b || b.y < 0 || b.y + b.height > 844) throw new Error(`"${id}" fora do ecrã`);
  }
  await shot('02_hoje_fullscreen_trabalhar.png');

  // 03 — ▶ Iniciar abre a folha "Quanto tempo?"
  await tap('iniciar-bloco');
  await screen('folha-tempo');
  await tap('tempo-45');
  await shot('03_selector_tempo_apos_play.png');

  // 04 — bloco a decorrer e tentativa de parar: pausa consciente de 5 s
  await tap('comecar-bloco');
  await screen('foco-ativo');
  await tap('parar');
  await screen('pausa-consciente');
  await page.waitForTimeout(1300);
  await shot('04_pausa_consciente_5s.png');
  await page.waitForTimeout(5000);
  await tap('sair-mesmo');
  await screen('screen-hoje');
  await noToast();

  // 05 — Zen: o fundo passa para as montanhas
  await tap('atv-zen');
  await shot('05_fundo_montanhas_zen.png');

  // 06 — noite: modo de descanso com o avatar a dormir
  await page.clock.setFixedTime(hoje(23, 10));
  await page.reload();
  await screen('screen-hoje', 60000);
  await tap('desligar-noite');
  await screen('desligar-ativo');
  await shot('06_modo_descanso_noite.png');

  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.png'));
  console.log(`\n${files.length} PNG em ${OUT}`);
} finally {
  await browser.close();
  stop();
}
