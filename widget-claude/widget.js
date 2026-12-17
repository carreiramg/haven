// HAVEN — widget "força do hábito": mascote grande, % que nunca volta a zero, água e blocos de foco.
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
const GROUND = P("#5B3BE0", "#2B1C78"), INK = "#FFFFFF", SOFT = "#FFFFFFE0", FAINT = { color: INK, opacity: 0.22 };
const { t, second, main, quiet, hero, root } = system({ ground: GROUND, ink: INK, gray: SOFT, accent: INK, muted: "#FFFFFFB8" });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const META = 2000, BLOCO = 25, INICIAL = 60;
const SKIN = "#FFD9B8", HAIR = "#2B1B12", FACE_INK = "#24170F";

// ---- força do hábito: elástica, um dia mau tira no máximo 15 ----
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const delta = r => Math.min(6, ((r.ml || 0) / 250) * 0.75) + Math.min(24, (r.blocks || 0) * 8);
function closeDay(forca, r) {
  let v = clamp(forca + delta(r), 0, 100);
  if (!(r.blocks > 0) && !((r.ml || 0) >= 500)) v -= 10;
  v = Math.max(forca - 15, v);
  return Math.round(clamp(v, Math.min(20, forca), 100));
}
// Fecha os dias que passaram desde a última vez, sem mexer no estado (render é puro)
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
  return (ctx.state.log[today] = ctx.state.log[today] || { ml: 0, blocks: 0, min: 0 });
}
function view(ctx) {
  const today = dayOf(ctx.now, ctx.timeZone), { forca, vals } = settle(ctx.state, today), r = ctx.state.log[today] || {};
  const ml = r.ml || 0, blocks = r.blocks || 0, a = ctx.state.active;
  const foco = Math.round(clamp(forca + delta(r), 0, 100));
  const end = a ? a.start + a.min * 60000 : 0;
  return { today, foco, ml, blocks, min: r.min || 0, closed: !!r.closed, metas: ml >= META && blocks >= 1, a, end, running: !!a && ctx.now < end - 1500, ready: !!a && ctx.now >= end - 1500,
    past: d => (d === today ? foco : vals[d] ?? ctx.state.log[d]?.v) };
}
const litros = (ctx, ml) => new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(ml / 1000) + " L";
const nivel = v => (v.closed ? "Dia concluído" : v.foco >= 75 ? "Forte" : v.foco >= 50 ? "A crescer" : "A recuperar");
const FRASES = ["Consistência vale mais do que perfeição.", "Um bloco hoje já conta.", "Um dia mau não apaga o caminho."];
const frase = v => (v.closed ? "Está feito por hoje. Pousa o telemóvel." : FRASES[v.today % 3]);

// ---- o mascote: cara redonda, o humor segue o dia ----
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

// ---- partes ----
const timer = (v, font = 13) => HStack({ spacing: 4 }, t("Foco", font, "semibold"), Text({ timerInterval: [v.a.start, v.end], countsDown: true, font, weight: "semibold", monospacedDigit: true, fixedSize: true, color: INK }));
const linha = (v, font = 13) => (v.running ? timer(v, font) : second(v.closed ? "Pousa o telemóvel" : litros(null, v.ml) + " · " + v.blocks + (v.blocks === 1 ? " bloco" : " blocos"), font, LEFT));
function primary(v, h = 40, small = false) {
  const o = { height: h, maxWidth: "infinity", ...(small ? { font: 13, padding: { horizontal: 6 }, spacing: 4 } : {}) };
  if (v.closed) return main(small ? "Abrir" : "Reabrir", "reopen", undefined, { icon: "arrow-counter-clockwise", ...o });
  if (v.ready) return main(small ? "Feito" : "Bloco feito", "done", undefined, { icon: "check", ...o });
  if (v.metas) return main(small ? "Noite" : "Concluir", "close", undefined, { icon: "moon", ...o });
  return main(small ? "Água" : "250 ml", "water", undefined, { icon: "drop", ...o });
}
// small: o ícone ao lado inicia ou para o bloco de foco
function focusIcon(v, ctx) {
  const run = v.running, label = run ? (ctx.state.armed ? "Parar o bloco, confirmar" : "Parar o bloco") : "Iniciar bloco de 25 min";
  return Button({ action: run ? "giveUp" : "start", hidden: v.closed || v.ready || (!run && v.metas) }, Icon(run ? (ctx.state.armed ? "x" : "stop") : "timer", { label, font: 17, weight: "semibold", color: INK, width: 36, height: 36, border: { color: { color: INK, opacity: 0.4 }, width: 1 }, clip: "circle" }));
}
const undo = (v, s = 32) => Button({ action: "undoWater", hidden: v.ml === 0 || v.closed }, Icon("arrow-bend-up-left", { label: "Tirar 250 ml", font: 17, weight: "semibold", color: INK, width: s, height: s, border: { color: { color: INK, opacity: 0.4 }, width: 1 }, clip: "circle" }));
const SEC = { width: 112 };
function secondBtn(v, ctx) {
  if (v.closed) return Button({ action: "water", hidden: true }, HStack({ height: 32, ...SEC }));
  if (v.ready || v.metas) return quiet("250 ml", "water", undefined, { icon: "drop", ...SEC });
  if (v.running) return quiet(ctx.state.armed ? "Sair" : "Parar", "giveUp", undefined, { icon: ctx.state.armed ? "x" : "stop", ...SEC });
  return quiet(BLOCO + " min", "start", undefined, { icon: "timer", ...SEC });
}
const buttons = (v, ctx, h = 40) => HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, primary(v, h), undo(v), secondBtn(v, ctx));
// 8 marcas de 250 ml
const glass = (v, h = 12) => HStack({ spacing: 5 }, Array.from({ length: 8 }, (_, i) => Capsule({ height: h, maxWidth: "infinity", fill: (i + 1) * 250 <= v.ml ? INK : FAINT, accentable: (i + 1) * 250 <= v.ml })));
function week(ctx, v, h) {
  const days = Array.from({ length: 7 }, (_, i) => v.today - 6 + i);
  return HStack({ spacing: 0 }, days.map((d, i) => {
    const val = v.past(d), on = val != null;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 30 },
      ZStack({ align: "bottom", width: 14, height: h }, Capsule({ fill: on ? INK : FAINT, width: 14, height: on ? Math.max(14, (val / 100) * h) : 14, opacity: d === v.today ? 1 : 0.85 })),
      t(sayDay(d, "pt-PT", { weekday: "narrow" }).toUpperCase(), 13, d === v.today ? "semibold" : "regular", { label: sayDay(d, "pt-PT", { weekday: "long" }) + ", " + (on ? val + "%" : "sem registo"), color: d === v.today ? INK : SOFT }))];
  }));
}
const head = s => t(s, 15, "semibold", LEFT);

function homeLarge(ctx, v, big) {
  const d = 104;
  const top = HStack({ spacing: 12, height: d },
    VStack({ align: "leading", spacing: 2, ...LEFT }, second("Força do hábito", 15), t(v.foco + "%", 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), t(nivel(v), 15, "semibold")),
    face(v, d));
  const agua = VStack({ spacing: 8 }, HStack(head("Água"), second(litros(ctx, v.ml) + " de 2 L", 15, { fixedSize: true })), glass(v));
  const blocos = VStack({ spacing: 8 }, HStack(head("Últimos 7 dias"), v.running ? timer(v, 15) : second(v.blocks + (v.blocks === 1 ? " bloco" : " blocos") + " hoje", 15, { fixedSize: true })), week(ctx, v, 36));
  const extra = big ? VStack({ spacing: 8 }, head("Últimas 10 semanas"),
    Dots({ data: Array.from({ length: 70 }, (_, i) => { const x = v.past(v.today - 69 + i); return x == null ? 0 : Math.max(0.15, x / 100); }), rows: 7, gap: 0.3, color: INK, empty: FAINT, today: 69, width: 220, height: 154, frameAlign: "leading", label: "Força do hábito por dia" })) : null;
  return VStack({ spacing: 14, ...FULL }, top, agua, blocos, extra, Spacer({ minLength: 0 }), buttons(v, ctx));
}

widget = {
  layout: 2,
  initialState: { log: {}, forca: INICIAL, from: null, active: null, armed: false },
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
    start(ctx) { apply(ctx); ctx.state.active = { start: ctx.now, min: BLOCO }; ctx.state.armed = false; },
    giveUp(ctx) { apply(ctx); if (!ctx.state.armed) { ctx.state.armed = true; return; } ctx.state.active = null; ctx.state.armed = false; },
    done(ctx) {
      const r = apply(ctx), a = ctx.state.active;
      if (a && ctx.now >= a.start + a.min * 60000 - 1500) { r.blocks = (r.blocks || 0) + 1; r.min = (r.min || 0) + a.min; ctx.state.active = null; }
      ctx.state.armed = false;
    },
    close(ctx) { const r = apply(ctx); if ((r.ml || 0) >= META && r.blocks >= 1) r.closed = true; ctx.state.armed = false; },
    reopen(ctx) { const r = apply(ctx); r.closed = false; },
  },
  leftOut: { small: ["undoWater"] },
  render(ctx) {
    const v = view(ctx), f = ctx.family;
    const body = f === "small" ? [
      HStack({ spacing: 4, align: "top" }, hero("Hábito", v.foco + "%", 34, { minScale: 0.7, ...LEFT }), face(v, 50)),
      linha(v, 13), Spacer({ minLength: 4 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, primary(v, 36, true), focusIcon(v, ctx)),
    ] : f === "medium" ? [
      HStack({ spacing: 12, align: "top" }, VStack({ align: "leading", spacing: 2, ...LEFT }, hero("Força do hábito", v.foco + "%", 34, { minScale: 0.7, ...LEFT }), linha(v, 15)), face(v, 74)),
      Spacer({ minLength: 8 }), buttons(v, ctx, 36),
    ] : f === "extraWide" ? [HStack({ spacing: 32, ...FULL }, homeLarge(ctx, v, false), VStack({ spacing: 14, ...FULL }, head("Últimas 10 semanas"),
      Dots({ data: Array.from({ length: 70 }, (_, i) => { const x = v.past(v.today - 69 + i); return x == null ? 0 : Math.max(0.15, x / 100); }), rows: 7, gap: 0.3, color: INK, empty: FAINT, today: 69, maxWidth: "infinity", label: "Força do hábito por dia" }),
      t(frase(v), 17, "semibold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 })))]
      : [homeLarge(ctx, v, f === "extraLarge")];
    return VStack({ ...root, design: "rounded", align: "leading", spacing: 0, padding: 4 }, body);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return Gauge({ value: v.foco, min: 0, max: 100, label: "Hábito", valueLabel: String(v.foco), style: "circularCapacity" }); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Hábito " + v.foco + "%", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(v.closed ? "Dia concluído" : litros(ctx, v.ml) + " · " + v.blocks + (v.blocks === 1 ? " bloco" : " blocos"), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(v.ml, META), total: META })); },
    inline: ctx => { const v = view(ctx); return Text("Hábito " + v.foco + "% · " + litros(ctx, v.ml)); },
  },
  control: ctx => { const v = view(ctx); return { title: "Água +250 ml", value: litros(ctx, v.ml) + " de 2 L", icon: "drop", action: "water" }; },
};
