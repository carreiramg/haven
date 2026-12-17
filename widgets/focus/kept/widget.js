// HAVEN — widget "Focus mode": um objetivo, mascote grande e força do hábito que nunca volta a zero.
const G = {"name": "Focus mode", "kind": "block", "block": 30, "goal": 60, "icon": "device-mobile-slash", "cicon": "moon", "short": "Focus", "ground": {"light": "#0E7C66", "dark": "#07463A"}};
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const GROUND = G.ground, INK = "#FFFFFF", SOFT = "#FFFFFFE0", FAINT = { color: INK, opacity: 0.22 };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: SOFT, ...o });
const pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
const main = (label, action, args, o = {}) => Button({ action, args, hidden: !!o.hidden }, pill(label, GROUND, { height: 40, padding: { horizontal: 16 }, background: INK, ...o, hidden: undefined }));
const ring = (icon, label, action, args, o = {}) => Button({ action, args, hidden: !!o.hidden }, Icon(icon, { label, font: 17, weight: "semibold", color: INK, width: o.s || 32, height: o.s || 32, border: { color: { color: INK, opacity: 0.4 }, width: 1 }, clip: "circle" }));
const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: INK, color: INK, lineGap: 3, padding: 4, ...FULL, design: "rounded" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const SKIN = "#FFD9B8", HAIR = "#2B1B12", FACE_INK = "#24170F", INICIAL = 60;
const WATER = G.kind === "water";

// ---- quanto leva hoje ----
const got = r => (WATER ? r.ml || 0 : r.min || 0);
const shareOf = r => Math.min(1, got(r) / G.goal);
const litros = ml => new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(ml / 1000) + " L";
const fmtMin = m => (m >= 60 ? Math.floor(m / 60) + "h" + (m % 60 ? String(m % 60).padStart(2, "0") : "") : m + " min");
const say = n => (WATER ? litros(n) : fmtMin(n));

// ---- força do hábito: elástica, um dia mau tira no máximo 15 ----
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const delta = r => shareOf(r) * 20;
function closeDay(forca, r) {
  let v = clamp(forca + delta(r), 0, 100);
  if (shareOf(r) < 0.25) v -= 10;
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
  return (ctx.state.log[today] = ctx.state.log[today] || {});
}
function view(ctx) {
  const today = dayOf(ctx.now, ctx.timeZone), { forca } = settle(ctx.state, today), r = ctx.state.log[today] || {}, a = ctx.state.active;
  const end = a ? a.start + a.min * 60000 : 0;
  return { today, r, n: got(r), share: shareOf(r), forca: Math.round(clamp(forca + delta(r), 0, 100)), done: shareOf(r) >= 1, a, end,
    running: !!a && ctx.now < end - 1500, ready: !!a && ctx.now >= end - 1500,
    shareAt: d => (d === today ? shareOf(r) : ctx.state.log[d] ? shareOf(ctx.state.log[d]) : null) };
}
const verdict = v => (v.done ? "Meta cumprida" : v.forca >= 75 ? "Forte" : v.forca >= 50 ? "A crescer" : "A recuperar");
const FRASES = ["Consistência vale mais do que perfeição.", "Um passo hoje já conta.", "Um dia mau não apaga o caminho."];

// ---- o mascote ----
function face(v, d) {
  const mood = v.a ? "foco" : v.done || v.forca >= 75 ? "feliz" : v.forca >= 50 ? "calmo" : "cansado";
  const path = (dd, paint) => Path({ d: dd, width: d, height: d, ...paint });
  const eye = x => (mood === "cansado" ? path([["M", x - 0.055, 0.56], ["L", x + 0.055, 0.56]], { stroke: FACE_INK, lineWidth: d * 0.04, lineCap: "round" })
    : path([["A", x, 0.55, 0.055, 0, 360], ["Z"]], { fill: FACE_INK }));
  const mouth = mood === "feliz" ? [["M", 0.4, 0.69], ["Q", 0.5, 0.8, 0.6, 0.69]] : mood === "cansado" ? [["M", 0.43, 0.73], ["Q", 0.5, 0.7, 0.57, 0.73]] : [["M", 0.42, 0.71], ["Q", 0.5, 0.76, 0.58, 0.71]];
  const label = { foco: "Mascote concentrado", feliz: "Mascote feliz", calmo: "Mascote calmo", cansado: "Mascote cansado" }[mood];
  return ZStack({ width: d, height: d, label },
    path([["A", 0.5, 0.52, 0.47, 0, 360], ["Z"]], { fill: SKIN }),
    path([["M", 0.05, 0.5], ["C", 0.03, 0.04, 0.97, 0.04, 0.95, 0.5], ["C", 0.8, 0.3, 0.2, 0.3, 0.05, 0.5], ["Z"]], { fill: HAIR }),
    mood === "foco" ? path([["M", 0.08, 0.36], ["C", 0.3, 0.27, 0.7, 0.27, 0.92, 0.36]], { stroke: "#FFC43D", lineWidth: d * 0.07, lineCap: "round" }) : null,
    eye(0.35), eye(0.65),
    path([["A", 0.24, 0.66, 0.06, 0, 360], ["Z"]], { fill: "#FF8FA0" }), path([["A", 0.76, 0.66, 0.06, 0, 360], ["Z"]], { fill: "#FF8FA0" }),
    path(mouth, { stroke: FACE_INK, lineWidth: d * 0.035, lineCap: "round" }));
}

// ---- controlos ----
const timer = (v, font = 13) => Text({ timerInterval: [v.a.start, v.end], countsDown: true, font, weight: "semibold", monospacedDigit: true, fixedSize: true, color: INK });
function act(v, ctx, h, small) {
  const o = { height: h, maxWidth: "infinity", ...(small ? { font: 13, padding: { horizontal: 6 }, spacing: 4 } : {}) };
  if (WATER) return main(small ? "250 ml" : "250 ml", "add", undefined, { icon: "plus", ...o });
  if (v.ready) return main(small ? "Feito" : "Bloco feito", "done", undefined, { icon: "check", ...o });
  if (v.running) return main(ctx.state.armed ? (small ? "Sair" : "Sair mesmo") : "Parar", "giveUp", undefined, { icon: ctx.state.armed ? "x" : "stop", ...o });
  return main(small ? G.block + " min" : "Iniciar " + G.block + " min", "start", undefined, { icon: "play", ...o });
}
const undo = (v, s = 36) => (WATER ? ring("arrow-bend-up-left", "Tirar 250 ml", "undo", undefined, { hidden: v.n === 0, s }) : null);
const line = (v, font) => (v.running ? (font > 13 ? HStack({ spacing: 4 }, t("Faltam", font, "regular", { color: SOFT }), timer(v, font)) : timer(v, font)) : second("de " + say(G.goal) + (font > 13 ? " · força " + v.forca + "%" : ""), font, LEFT));
// As marcas do dia: copos de 250 ml, ou blocos
const marks = v => { const total = WATER ? 8 : Math.max(1, Math.round(G.goal / G.block)), step = G.goal / total;
  return HStack({ spacing: 5 }, Array.from({ length: total }, (_, i) => Capsule({ height: 12, maxWidth: "infinity", fill: (i + 1) * step <= v.n + 0.01 ? INK : FAINT, accentable: (i + 1) * step <= v.n + 0.01 }))); };
function week(ctx, v, h, w = 30) {
  const days = Array.from({ length: 7 }, (_, i) => v.today - 6 + i);
  return HStack({ spacing: 0, ...(w < 30 ? { width: 7 * w + 30 } : {}) }, days.map((d, i) => {
    const s = v.shareAt(d), on = s != null && s > 0;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: w },
      ZStack({ align: "bottom", width: Math.min(14, w), height: h }, Capsule({ fill: on ? INK : FAINT, width: Math.min(14, w), height: on ? Math.max(Math.min(14, w), s * h) : Math.min(14, w) })),
      t(sayDay(d, "pt-PT", { weekday: "narrow" }).toUpperCase(), 13, d === v.today ? "semibold" : "regular", { label: sayDay(d, "pt-PT", { weekday: "long" }) + ", " + Math.round((s || 0) * 100) + "% da meta", color: d === v.today ? INK : SOFT }))];
  }));
}
const head = s => t(s, 15, "semibold", LEFT);
const year = (v, o) => Dots({ data: Array.from({ length: 70 }, (_, i) => { const s = v.shareAt(v.today - 69 + i); return s == null ? 0 : Math.max(0.15, s); }), rows: 7, gap: 0.3, color: INK, empty: FAINT, today: 69, label: G.name + " por dia", ...o });

function large(ctx, v, big) {
  const top = HStack({ spacing: 12, height: 104 },
    VStack({ align: "leading", spacing: 2, ...LEFT }, second(G.name + " hoje", 15), t(say(v.n), 48, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), line(v, 15)),
    face(v, 104));
  return VStack({ spacing: 14, ...FULL }, top,
    VStack({ spacing: 8 }, HStack(head(verdict(v)), second((WATER ? "copos de 250 ml" : "blocos de " + G.block + " min"), 15, { fixedSize: true })), marks(v)),
    VStack({ spacing: 8 }, head("Últimos 7 dias"), week(ctx, v, 36)),
    big ? VStack({ spacing: 8 }, head("Últimas 10 semanas"), year(v, { width: 220, height: 154, frameAlign: "leading" })) : null,
    Spacer({ minLength: 0 }),
    HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, act(v, ctx, 40), undo(v, 40)));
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
  actions: WATER ? {
    add(ctx) { const r = apply(ctx); r.ml = Math.min(10000, (r.ml || 0) + 250); },
    undo(ctx) { const r = apply(ctx); r.ml = Math.max(0, (r.ml || 0) - 250); },
  } : {
    start(ctx) { apply(ctx); if (!ctx.state.active) ctx.state.active = { start: ctx.now, min: G.block }; ctx.state.armed = false; },
    giveUp(ctx) { apply(ctx); if (!ctx.state.armed) { ctx.state.armed = true; return; } ctx.state.active = null; ctx.state.armed = false; },
    done(ctx) {
      const r = apply(ctx), a = ctx.state.active;
      if (a && ctx.now >= a.start + a.min * 60000 - 1500) { r.min = (r.min || 0) + a.min; r.blocks = (r.blocks || 0) + 1; ctx.state.active = null; }
      ctx.state.armed = false;
    },
  },
  leftOut: WATER ? { small: ["undo"] } : undefined,
  render(ctx) {
    const v = view(ctx), f = ctx.family;
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 0 },
      HStack({ spacing: 6, align: "top" }, VStack({ align: "leading", spacing: 2, ...LEFT }, t(G.short, 15, "regular", { color: SOFT }),
        t(say(v.n), 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), line(v, 13)), face(v, 46)),
      Spacer({ minLength: 4 }), HStack({ margin: { horizontal: -4, bottom: -4 } }, act(v, ctx, 36, true)));
    if (f === "medium") return VStack({ ...root, align: "leading", spacing: 0 },
      HStack({ spacing: 12, align: "top" }, VStack({ align: "leading", spacing: 2, ...LEFT }, HStack({ spacing: 6 }, Icon(G.icon, { font: 15, color: INK }), t(G.name.length > 9 ? G.short : G.name, 15, "semibold")),
        t(say(v.n), 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 }), line(v, 13)), week(ctx, v, 24, 12), face(v, 58)),
      Spacer({ minLength: 6 }), HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, act(v, ctx, 36), undo(v, 36)));
    if (f === "extraWide") return VStack({ ...root, spacing: 0 }, HStack({ spacing: 32, ...FULL }, VStack({ width: (ctx.width - 72) / 2 }, large(ctx, v, false)),
      VStack({ spacing: 14, width: (ctx.width - 72) / 2, maxHeight: "infinity" }, head("Últimas 10 semanas"), year(v, { maxWidth: "infinity" }), t(FRASES[v.today % 3], 17, "semibold", { lineLimit: 3, ...LEFT }), Spacer({ minLength: 0 }))));
    return VStack({ ...root, spacing: 0 }, large(ctx, v, f === "extraLarge"));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return Gauge({ value: v.share, min: 0, max: 1, label: G.short, valueLabel: G.short, style: "circularCapacity" }); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(G.name, { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(say(v.n) + " de " + say(G.goal), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(v.n, G.goal), total: G.goal })); },
    inline: ctx => { const v = view(ctx); return Text(G.name + " " + say(v.n) + " de " + say(G.goal)); },
  },
  control: ctx => { const v = view(ctx);
    const val = v.done ? "Meta feita" : say(v.n) + " hoje";
    if (WATER) return { title: "Água +250 ml", value: val, icon: "drop", action: "add" };
    if (v.ready) return { title: "Bloco feito", value: val, icon: "check", action: "done" };
    if (v.a) return { title: ctx.state.armed ? "Parar mesmo?" : "Parar bloco", value: "A correr", icon: "stop", action: "giveUp" };
    return { title: "Iniciar " + G.block + " min", value: val, icon: G.cicon, action: "start" }; },
};
