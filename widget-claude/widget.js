// HAVEN — widget de objetivos: água, trabalhar, treinar, ler e desligar. Mascote grande, força do hábito que nunca volta a zero.
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
const GROUND = P("#5B3BE0", "#2B1C78"), INK = "#FFFFFF", SOFT = "#FFFFFFE0", FAINT = { color: INK, opacity: 0.22 };
const { t, second, main, quiet, root } = system({ ground: GROUND, ink: INK, gray: SOFT, accent: INK, muted: "#FFFFFFB8" });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const META = 2000, INICIAL = 60;
const SKIN = "#FFD9B8", HAIR = "#2B1B12", FACE_INK = "#24170F";

// Os objetivos. A água conta copos; os outros contam minutos em blocos que só valem se chegarem ao fim.
const GOALS = [
  { key: "agua", name: "Água", icon: "drop" },
  { key: "trabalhar", name: "Trabalhar", icon: "briefcase", block: 25, goal: 100 },
  { key: "treinar", name: "Treinar", icon: "barbell", block: 30, goal: 30 },
  { key: "ler", name: "Ler", icon: "book-open", block: 15, goal: 30 },
  { key: "desligar", name: "Desligar", icon: "device-mobile-slash", block: 60, goal: 60 },
];
const byKey = k => GOALS.find(g => g.key === k) || GOALS[1];

// ---- força do hábito: elástica, um dia mau tira no máximo 15 ----
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const delta = r => Math.min(6, ((r.ml || 0) / 250) * 0.75) + Math.min(24, (r.blocks || 0) * 8);
function closeDay(forca, r) {
  let v = clamp(forca + delta(r), 0, 100);
  if (!(r.blocks > 0) && !((r.ml || 0) >= 500)) v -= 10;
  v = Math.max(forca - 15, v);
  return Math.round(clamp(v, Math.min(20, forca), 100));
}
function settle(s, today) {
  let forca = s.forca ?? INICIAL, d = s.from ?? today;
  const vals = {};
  if (today - d > 120) d = today - 120;
  for (; d < today; d++) { forca = closeDay(forca, s.log[d] || {}); vals[d] = forca; }
  return { forca, vals };
}
function apply(ctx) {
  const today = dayOf(ctx.now, ctx.timeZone), { forca, vals } = settle(ctx.state, today);
  for (const d in vals) ctx.state.log[d] = { ...(ctx.state.log[d] || {}), v: vals[d] };
  for (const d in ctx.state.log) if (+d < today - 120) delete ctx.state.log[d];
  ctx.state.forca = forca; ctx.state.from = today;
  const r = (ctx.state.log[today] = ctx.state.log[today] || { ml: 0, blocks: 0 });
  r.mins = r.mins || { trabalhar: r.min || 0 };
  return r;
}
function view(ctx) {
  const today = dayOf(ctx.now, ctx.timeZone), { forca, vals } = settle(ctx.state, today), r = ctx.state.log[today] || {};
  const ml = r.ml || 0, blocks = r.blocks || 0, mins = r.mins || { trabalhar: r.min || 0 }, a = ctx.state.active;
  const foco = Math.round(clamp(forca + delta(r), 0, 100)), end = a ? a.start + a.min * 60000 : 0;
  const sel = GOALS[((ctx.state.sel || {})[ctx.family] ?? 0) % GOALS.length];
  return { today, foco, ml, blocks, mins, sel, closed: !!r.closed, metas: ml >= META && blocks >= 1, a, aGoal: a ? a.goal || "trabalhar" : null, end,
    running: !!a && ctx.now < end - 1500, ready: !!a && ctx.now >= end - 1500, past: d => (d === today ? foco : vals[d] ?? ctx.state.log[d]?.v) };
}
const litros = ml => new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(ml / 1000) + " L";
const fmtMin = m => (m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : "") : m + " min");
const nivel = v => (v.foco >= 75 ? "Forte" : v.foco >= 50 ? "A crescer" : "A recuperar");
const FRASES = ["Consistência vale mais do que perfeição.", "Um bloco hoje já conta.", "Um dia mau não apaga o caminho."];
// O que cada objetivo leva hoje, e se a meta está feita
const amount = (v, g) => (g.key === "agua" ? litros(v.ml) : fmtMin(v.mins[g.key] || 0));
const target = g => (g.key === "agua" ? "de 2 L" : "de " + fmtMin(g.goal));
const met = (v, g) => (g.key === "agua" ? v.ml >= META : (v.mins[g.key] || 0) >= g.goal);
const share = (v, g) => Math.min(1, g.key === "agua" ? v.ml / META : (v.mins[g.key] || 0) / g.goal);

// ---- o mascote ----
function face(v, d) {
  const mood = v.closed ? "dorme" : v.a ? "foco" : v.foco >= 75 ? "feliz" : v.foco >= 50 ? "calmo" : "cansado";
  const path = (dd, paint) => Path({ d: dd, width: d, height: d, ...paint });
  const eye = x => (mood === "dorme" ? path([["M", x - 0.06, 0.55], ["Q", x, 0.6, x + 0.06, 0.55]], { stroke: FACE_INK, lineWidth: d * 0.035, lineCap: "round" })
    : mood === "cansado" ? path([["M", x - 0.055, 0.56], ["L", x + 0.055, 0.56]], { stroke: FACE_INK, lineWidth: d * 0.04, lineCap: "round" })
    : path([["A", x, 0.55, 0.055, 0, 360], ["Z"]], { fill: FACE_INK }));
  const mouth = mood === "feliz" ? [["M", 0.4, 0.69], ["Q", 0.5, 0.8, 0.6, 0.69]] : mood === "cansado" ? [["M", 0.43, 0.73], ["Q", 0.5, 0.7, 0.57, 0.73]]
    : mood === "dorme" ? [["M", 0.46, 0.72], ["Q", 0.5, 0.75, 0.54, 0.72]] : [["M", 0.42, 0.71], ["Q", 0.5, 0.76, 0.58, 0.71]];
  const label = { dorme: "Mascote a dormir", foco: "Mascote concentrado", feliz: "Mascote feliz", calmo: "Mascote calmo", cansado: "Mascote cansado" }[mood];
  return ZStack({ width: d, height: d, label },
    path([["A", 0.5, 0.52, 0.47, 0, 360], ["Z"]], { fill: SKIN }),
    path([["M", 0.05, 0.5], ["C", 0.03, 0.04, 0.97, 0.04, 0.95, 0.5], ["C", 0.8, 0.3, 0.2, 0.3, 0.05, 0.5], ["Z"]], { fill: HAIR }),
    mood === "foco" ? path([["M", 0.08, 0.36], ["C", 0.3, 0.27, 0.7, 0.27, 0.92, 0.36]], { stroke: "#FFC43D", lineWidth: d * 0.07, lineCap: "round" }) : null,
    eye(0.35), eye(0.65),
    path([["A", 0.24, 0.66, 0.06, 0, 360], ["Z"]], { fill: "#FF8FA0" }), path([["A", 0.76, 0.66, 0.06, 0, 360], ["Z"]], { fill: "#FF8FA0" }),
    path(mouth, { stroke: FACE_INK, lineWidth: d * 0.035, lineCap: "round" }));
}

// ---- controlos ----
const ring = (icon, label, action, args, o = {}) => Button({ action, args, hidden: !!o.hidden }, Icon(icon, { label, font: 17, weight: "semibold", color: INK, width: o.s || 32, height: o.s || 32, border: { color: { color: INK, opacity: 0.4 }, width: 1 }, clip: "circle" }));
const timer = (v, font = 13) => Text({ timerInterval: [v.a.start, v.end], countsDown: true, font, weight: "semibold", monospacedDigit: true, fixedSize: true, color: INK });
// O botão principal do objetivo escolhido: +250 ml, iniciar, parar (2 toques) ou "feito"
function act(v, g, ctx, h, small) {
  const o = { height: h, maxWidth: "infinity", ...(small ? { font: 13, padding: { horizontal: 6 }, spacing: 4 } : {}) };
  if (g.key === "agua") return main(small ? "250" : "250 ml", "water", undefined, { icon: "plus", ...o });
  if (v.a && v.aGoal === g.key) return v.ready ? main("Feito", "done", undefined, { icon: "check", ...o })
    : main(ctx.state.armed ? (small ? "Sair" : "Sair mesmo") : "Parar", "giveUp", undefined, { icon: ctx.state.armed ? "x" : "stop", ...o });
  if (v.a) return main(small ? "Ocupado" : "Outro bloco a correr", "start", { goal: g.key }, { icon: "timer", ...o, hidden: true });
  return main(small ? g.block + "m" : "Iniciar " + g.block + " min", "start", { goal: g.key }, { icon: "play", ...o });
}
const nav = (s = 32) => [ring("caret-left", "Objetivo anterior", "next", { dir: -1 }, { s }), ring("caret-right", "Objetivo seguinte", "next", { dir: 1 }, { s })];
const pager = v => Dots({ data: GOALS.map(g => (g === v.sel ? 1 : 0.35)), columns: GOALS.length, gap: 0.6, color: INK, empty: FAINT, width: 46, height: 6, label: "Objetivo " + (GOALS.indexOf(v.sel) + 1) + " de " + GOALS.length });

function closedView(ctx, v, f) {
  const d = f === "small" ? 54 : f === "medium" ? 78 : 120;
  const top = HStack({ spacing: 12, align: "top" }, VStack({ align: "leading", spacing: 4, ...LEFT },
    t("Dia concluído", 15, "semibold"), t(f === "small" ? "Está feito." : "Está feito por hoje.", f === "small" ? 20 : 28, "bold", { lineLimit: 2 }),
    f === "small" ? null : second("Pousa o telemóvel.", 15)), face(v, d));
  const facts = f === "small" ? null : second(litros(v.ml) + " de água · " + v.blocks + (v.blocks === 1 ? " bloco" : " blocos") + " · hábito " + v.foco + "%", 15, LEFT);
  return VStack({ spacing: 12, ...FULL }, top, facts, Spacer({ minLength: 0 }), HStack({ margin: { horizontal: -4, bottom: -4 } }, quiet("Reabrir o dia", "reopen", undefined, { icon: "arrow-counter-clockwise", ...(f === "small" ? { font: 13 } : {}) })));
}

// Uma linha por objetivo (large): ícone, nome, quanto leva, barra e o seu botão
function goalRow(v, g, ctx, cw) {
  const run = v.a && v.aGoal === g.key && v.running;
  const btn = g.key === "agua" ? HStack({ spacing: 6 }, ring("minus", "Tirar 250 ml", "undoWater", undefined, { hidden: v.ml === 0 }), ring("plus", "Mais 250 ml", "water"))
    : v.a && v.aGoal === g.key ? (v.ready ? ring("check", "Bloco de " + g.name + " feito", "done") : ring(ctx.state.armed ? "x" : "stop", ctx.state.armed ? "Sair mesmo do bloco" : "Parar o bloco", "giveUp"))
    : ring("play", "Iniciar " + g.block + " min de " + g.name, "start", { goal: g.key }, { hidden: !!v.a });
  return HStack({ spacing: 12, height: 36 },
    Icon(met(v, g) ? "check-circle" : g.icon, { font: 17, color: INK, style: met(v, g) ? "fill" : undefined, width: 32, height: 32, background: FAINT, clip: "circle", label: met(v, g) ? g.name + ", meta feita" : g.name }),
    VStack({ align: "leading", spacing: 4, ...LEFT },
      HStack({ spacing: 6 }, t(g.name, 15, "semibold"), run ? timer(v, 13) : second(amount(v, g) + " " + target(g), 13, { ...LEFT })),
      ZStack({ align: "leading", height: 6, maxWidth: "infinity", clip: "capsule" }, Capsule({ fill: FAINT }), Capsule({ fill: INK, width: Math.max(6, share(v, g) * (cw - 126)), hidden: share(v, g) === 0, accentable: true }))),
    HStack({ width: 70, frameAlign: "trailing" }, btn));
}

function homeLarge(ctx, v, big, cw = ctx.width - 40) {
  const d = 96;
  const top = HStack({ spacing: 12, height: d },
    VStack({ align: "leading", spacing: 2, ...LEFT }, second("Força do hábito", 15), t(v.foco + "%", 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }),
      HStack({ spacing: 8, height: 32 }, t(nivel(v), 15, "semibold"), ring("moon", "Concluir o dia", "close", undefined, { hidden: !v.metas }))),
    face(v, d));
  const extra = big ? VStack({ spacing: 8 }, t("Últimas 10 semanas", 15, "semibold", LEFT),
    Dots({ data: Array.from({ length: 70 }, (_, i) => { const x = v.past(v.today - 69 + i); return x == null ? 0 : Math.max(0.15, x / 100); }), rows: 7, gap: 0.3, color: INK, empty: FAINT, today: 69, width: 210, height: 147, label: "Força do hábito por dia" })) : null;
  return VStack({ spacing: 14, ...FULL }, top, VStack({ spacing: 2 }, GOALS.map(g => goalRow(v, g, ctx, cw))), extra, Spacer({ minLength: 0 }));
}

widget = {
  layout: 2,
  initialState: { log: {}, forca: INICIAL, from: null, active: null, armed: false, sel: {} },
  refreshMinutes: 720,
  timeline(ctx) {
    const e = midnights(ctx.now), a = ctx.state.active;
    if (a && a.start + a.min * 60000 > ctx.now) e.push({ at: a.start + a.min * 60000 + 1000, state: {} });
    return e.sort((x, y) => x.at - y.at);
  },
  relevantNow(ctx) { return !!ctx.state.active; },
  actions: {
    water(ctx) { const r = apply(ctx); r.ml = Math.min(4000, (r.ml || 0) + 250); ctx.state.armed = false; },
    undoWater(ctx) { const r = apply(ctx); r.ml = Math.max(0, (r.ml || 0) - 250); ctx.state.armed = false; },
    start(ctx, args) { apply(ctx); if (ctx.state.active) return; const g = byKey(args?.goal); ctx.state.active = { start: ctx.now, min: g.block, goal: g.key }; ctx.state.armed = false; },
    giveUp(ctx) { apply(ctx); if (!ctx.state.armed) { ctx.state.armed = true; return; } ctx.state.active = null; ctx.state.armed = false; },
    done(ctx) {
      const r = apply(ctx), a = ctx.state.active;
      if (a && ctx.now >= a.start + a.min * 60000 - 1500) { const k = a.goal || "trabalhar"; r.blocks = (r.blocks || 0) + 1; r.mins[k] = (r.mins[k] || 0) + a.min; ctx.state.active = null; }
      ctx.state.armed = false;
    },
    close(ctx) { const r = apply(ctx); if ((r.ml || 0) >= META && r.blocks >= 1) r.closed = true; ctx.state.armed = false; },
    reopen(ctx) { const r = apply(ctx); r.closed = false; },
    next(ctx, args) { ctx.state.sel = ctx.state.sel || {}; const i = (ctx.state.sel[ctx.family] ?? 0) + (args?.dir || 1); ctx.state.sel[ctx.family] = (i + GOALS.length) % GOALS.length; ctx.state.armed = false; },
  },
  leftOut: { small: ["undoWater", "close"], large: ["next"], extraLarge: ["next"] },
  render(ctx) {
    const v = view(ctx), f = ctx.family, g = v.sel, run = v.a && v.aGoal === g.key && v.running;
    if (v.closed) return VStack({ ...root, design: "rounded", align: "leading", spacing: 0 }, closedView(ctx, v, f === "extraWide" ? "large" : f));
    const head = (font) => HStack({ spacing: 6 }, Icon(g.icon, { font: 15, color: INK }), t(g.name, font, "semibold"), Spacer({ minLength: 4 }), pager(v));
    const body = f === "small" ? [
      HStack({ spacing: 6, align: "top" }, VStack({ align: "leading", spacing: 2, ...LEFT }, t(g.name, 15, "regular", { color: SOFT }),
        t(amount(v, g), 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), run ? timer(v, 13) : second(target(g), 13)), face(v, 46)),
      Spacer({ minLength: 4 }),
      HStack({ spacing: 6, margin: { horizontal: -4, bottom: -4 } }, act(v, g, ctx, 36, true), ring("caret-right", "Objetivo seguinte", "next", { dir: 1 }, { s: 36 })),
    ] : f === "medium" ? [
      HStack({ spacing: 12, align: "top" }, VStack({ align: "leading", spacing: 2, ...LEFT }, head(15),
        t(amount(v, g), 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }),
        run ? HStack({ spacing: 4 }, t("Faltam", 13, "regular", { color: SOFT }), timer(v, 13)) : second(target(g) + " · hábito " + v.foco + "%", 13, LEFT)), face(v, 70)),
      Spacer({ minLength: 6 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, act(v, g, ctx, 36),
        g.key === "agua" ? ring("arrow-bend-up-left", "Tirar 250 ml", "undoWater", undefined, { hidden: v.ml === 0, s: 36 }) : (v.metas ? ring("moon", "Concluir o dia", "close", undefined, { s: 36 }) : ring("moon", "Concluir o dia", "close", undefined, { s: 36, hidden: true })),
        nav(36)),
    ] : f === "extraWide" ? [HStack({ spacing: 32, ...FULL }, VStack({ width: (ctx.width - 72) / 2 }, homeLarge(ctx, v, false, (ctx.width - 72) / 2)), VStack({ spacing: 14, width: (ctx.width - 72) / 2, maxHeight: "infinity" }, t("Últimas 10 semanas", 15, "semibold", LEFT),
      Dots({ data: Array.from({ length: 70 }, (_, i) => { const x = v.past(v.today - 69 + i); return x == null ? 0 : Math.max(0.15, x / 100); }), rows: 7, gap: 0.3, color: INK, empty: FAINT, today: 69, maxWidth: "infinity", label: "Força do hábito por dia" }),
      t(FRASES[v.today % 3], 17, "semibold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 })))]
      : [homeLarge(ctx, v, f === "extraLarge")];
    return VStack({ ...root, design: "rounded", align: "leading", spacing: 0 }, body);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return Gauge({ value: v.foco, min: 0, max: 100, label: "Hábito", valueLabel: String(v.foco), style: "circularCapacity" }); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Hábito " + v.foco + "%", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(v.closed ? "Dia concluído" : litros(v.ml) + " · " + v.blocks + (v.blocks === 1 ? " bloco" : " blocos"), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(v.ml, META), total: META })); },
    inline: ctx => { const v = view(ctx); return Text("Hábito " + v.foco + "% · " + litros(v.ml)); },
  },
  control: ctx => { const v = view(ctx); return { title: "Água +250 ml", value: litros(v.ml) + " de 2 L", icon: "drop", action: "water" }; },
};
