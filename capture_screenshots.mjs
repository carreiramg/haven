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

  /** Confirma que um elemento está todo visível no ecrã, acima da barra de separadores, sem scroll. */
  const visivelSemScroll = async (id) => {
    const box = await page.getByTestId(id).first().boundingBox();
    const tab = await page.getByTestId('tab-hoje').first().boundingBox();
    const scrollY = await page.evaluate(() => Math.max(...[...document.querySelectorAll('div')].map((d) => d.scrollTop)));
    const limite = Math.min(844, tab ? tab.y : 844);
    if (!box || box.y < 0 || box.y + box.height > limite || scrollY > 0) throw new Error(`"${id}" não está visível sem scroll (${JSON.stringify(box)}, limite ${limite})`);
    console.log(`  · ${id} visível (fundo a ${Math.round(box.y + box.height)} px de ${Math.round(limite)} px)`);
  };

  // Dados de base: corpo a evoluir, alguns dias bons e uma "força do hábito" com altos e baixos
  await patch((s, day) => {
    const now = Date.now();
    s.bio = [[85, 24], [81.6, 21], [77.9, 18.2], [74.3, 15.6], [72.4, 14.1]].map(([peso, mg], i) => ({ id: 'w' + i, ts: now - (4 - i) * 21 * 864e5, peso, mg }));
    const extra = [];
    for (let i = 1; i < 300; i++) if ((i * 7) % 10 < 6) extra.push(day(i));
    s.marked = extra;
    const curva = [52, 55, 60, 58, 63, 67, 66, 70, 73, 60, 62, 66, 69, 72, 71, 74, 77, 79, 66, 68, 71, 74, 76, 75, 78, 80, 78];
    s.historico = curva.map((valor, i) => ({ day: day(curva.length - i), valor }));
    s.forca = 78;
    s.waterMl = 750;
    s.lastSeen = Date.now();
    return s;
  });

  // 01 — Hoje com Trabalhar: 4 subcategorias numa linha e "Iniciar bloco" visível sem scroll
  await tap('atv-trabalhar');
  await tap('tipo-plan');
  for (const atv of ['treinar', 'zen', 'trabalhar']) {
    await tap(`atv-${atv}`);
    await visivelSemScroll('iniciar-bloco');
  }
  for (const t of ['deep', 'plan', 'reuniao', 'projeto']) await visivelSemScroll(`tipo-${t}`);
  await shot('01_hoje_trabalhar_sem_scroll.png');

  // 02 — pausa consciente ao tentar interromper um bloco
  await tap('iniciar-bloco');
  await screen('foco-ativo');
  await page.waitForTimeout(1500);
  await tap('parar');
  await screen('pausa-consciente');
  await page.waitForTimeout(1300); // contagem a meio (3–4 s)
  await shot('02_pausa_consciente_5s.png');
  await tap('voltar-foco');
  await tap('parar');
  await page.waitForTimeout(5600);
  await tap('sair-mesmo');
  await noToast();

  // 03 — modo Treinar: avatar com ombros e braços ajustados
  await tap('tab-hoje');
  await screen('screen-hoje');
  await tap('atv-treinar');
  await tap('iniciar-bloco');
  await screen('foco-ativo');
  await page.waitForTimeout(2200);
  await shot('03_treinar_avatar_refinado.png');
  await tap('parar');
  await page.waitForTimeout(5600);
  await tap('sair-mesmo');
  await noToast();

  // 04 — 2 L de água + 1 bloco concluído → "Concluir o dia" → fecho calmo
  await patch((s) => {
    s.waterMl = 2000;
    s.blocks = [{ id: 'b1', ts: Date.now() - 2 * 3600e3, min: 25, atividade: 'trabalhar', tipo: 'deep' }, { id: 'b2', ts: Date.now() - 3600e3, min: 45, atividade: 'trabalhar', tipo: 'projeto' }];
    return s;
  });
  await tap('concluir-dia');
  await screen('dia-concluido');
  await shot('04_dia_concluido_anti_scroll.png');

  // 05 — Progresso: força do hábito elástica + grelha anual
  await tap('tab-progresso');
  await screen('screen-progresso');
  await page.getByTestId('forca-habito').first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.evaluate(() => document.querySelectorAll('div').forEach((d) => { if (d.scrollTop > 0) d.scrollTop -= 10; }));
  await shot('05_progresso_forca_habito.png');

  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.png'));
  console.log(`\n${files.length} PNG em ${OUT}`);
} finally {
  await browser.close();
  stop();
}
