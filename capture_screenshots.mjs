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

  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await screen('bem-vindo', 240000); // o 1.º bundle do Metro pode demorar
  await page.getByTestId('nome').fill('Marco');
  await tap('comecar');
  await screen('screen-hoje');

  // 01 — voltou depois de um dia fora: "Que bom ter-te de volta, Marco!"
  await patch((s, day) => {
    s.marked = [1, 2, 3, 4, 6, 7, 9, 10, 11, 14, 15, 17].map(day);
    s.lastSeen = Date.now() - 30 * 3600e3;
    return s;
  });
  await shot('01_hoje_ola_marco.png');

  // 02 — ainda sem água hoje
  await patch((s) => {
    s.lastSeen = Date.now();
    return s;
  });
  await shot('02_hoje_lembrete_agua.png');

  // 03 — perto de um marco de peso, cenário de ginásio
  await patch((s) => {
    const now = Date.now();
    s.bio = [[85, 24], [81.6, 21], [77.9, 18.2], [74.3, 15.6], [71.2, 13.4]].map(([peso, mg], i) => ({ id: 'w' + i, ts: now - (4 - i) * 21 * 864e5, peso, mg }));
    s.waterMl = 500;
    return s;
  });
  await tap('atv-treinar');
  await shot('03_hoje_quase_70kg_gym.png');

  // 04 — 2 L de água + 50 min de trabalho
  await patch((s, day) => {
    const now = Date.now();
    s.waterMl = 2000;
    s.blocks = [{ id: 'b1', ts: now - 3 * 3600e3, min: 25, atividade: 'trabalhar', tipo: 'deep' }, { id: 'b2', ts: now - 3600e3, min: 25, atividade: 'trabalhar', tipo: 'projeto' }];
    if (!s.marked.includes(day(0))) s.marked.push(day(0));
    return s;
  });
  await shot('04_hoje_copo_cheio.png');

  // 05–07 — modo foco: o avatar faz a atividade no seu cenário
  await bloco('trabalhar', '05_foco_trabalhar_secretaria.png');
  await bloco('treinar', '06_foco_treinar_ginasio.png');
  await bloco('zen', '07_foco_zen_natureza.png');

  // 08 — modo desligar: noite
  await tap('tab-hoje');
  await tap('desligar-noite');
  await screen('desligar-ativo');
  await page.waitForTimeout(400);
  await shot('08_desligar_noite.png');
  await tap('ligar');
  await noToast();

  // 09 — modo desligar: em casa, com os passos para silenciar notificações
  await tap('desligar-casa');
  await screen('desligar-ativo');
  await tap('ajuda-notificacoes');
  await shot('09_desligar_em_casa.png');
  await tap('ligar');
  await noToast();

  // 10 — progresso: antes vs. agora
  await patch((s, day) => {
    const extra = [];
    for (let i = 18; i < 300; i++) if ((i * 7) % 10 < 6) extra.push(day(i));
    s.marked = [...new Set([...s.marked, ...extra])];
    return s;
  });
  await tap('tab-progresso');
  await screen('screen-progresso');
  await shot('10_progresso_antes_agora.png');

  // 11 — excesso de telemóvel: foco baixo, avatar cansado, sugestão de Zen
  await patch((s) => {
    s.screenMin = 360;
    return s;
  });
  await tap('atv-zen');
  await shot('11_hoje_excesso_ecra.png');

  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.png'));
  console.log(`\n${files.length} PNG em ${OUT}`);
} finally {
  await browser.close();
  stop();
}
