// Work days: this month's days worked and off, money earned, got and left to get. One tap marks today worked, another switches paid.
const RATE = 25000, CUR = "AMD";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark });
const BLUE = P("#1F7FB8", "#4FB3E8"), ORANGE = P("#B4500A", "#FF9A4D");
const PAIDFILL = P("#4FB3E8", "#2A7FB5"), PAIDINK = P("#0B1A2C", "#FFFFFF"), DUEFILL = P("#FFE4CF", "#4A2810");
const { ground, ink, t, second, main, quiet, round, hero, root } = system({ ground: P("#FFFFFF", "#0B1726"), well: P("#F1F7FB", "#11233A"), ink: P("#10223A", "#E8F0F8"), gray: P("#10223AB3", "#E8F0F8B3"), muted: P("#10223A9E", "#E8F0F88C"), accent: BLUE });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, MINE = { privacy: true };

// from start.js, as they are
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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const today = ctx => dayOf(ctx.now, ctx.timeZone);
const num = (ctx, v) => new Intl.NumberFormat(ctx.locale, { maximumFractionDigits: 0 }).format(v);
const compact = (ctx, v) => new Intl.NumberFormat(ctx.locale, { notation: "compact", maximumFractionDigits: 1 }).format(v);
function month(ctx) {
  const td = today(ctx), { year, month: m } = partsOf(td), first = dayAt(year, m, 1), n = daysInMonth(year, m);
  const list = [];
  let w = 0, o = 0, e = 0, g = 0;
  for (let d = first; d < first + n; d++) {
    const r = (ctx.state.days || {})[d];
    if (!r) continue;
    list.push({ k: d, ...r });
    if (r.w) { w++; e += r.a; if (r.p) g += r.a; } else o++;
  }
  return { td, first, n, list: list.reverse(), w, o, e, g, l: e - g, name: sayDay(td, ctx.locale, { month: "long" }) };
}
function change(ctx, k, rec) {
  const days = { ...(ctx.state.days || {}) };
  ctx.state.undo = [...(ctx.state.undo || []), { k, prev: days[k] ?? null }].slice(-10);
  if (rec) days[k] = rec; else delete days[k];
  ctx.state.days = days;
}

// Today's main control: mark worked, then switch paid / not paid.
const todayBtn = (ctx, s, o = {}, sm = false) => {
  const r = (ctx.state.days || {})[s.td];
  if (!r || !r.w) return main(sm ? "Worked" : "Worked today", "worked", {}, { icon: sm ? undefined : "briefcase", maxWidth: "infinity", ...o });
  return Button({ action: "pay", args: {} }, HStack({ spacing: 6, clip: "capsule", height: 40, maxWidth: "infinity", padding: { horizontal: 12 }, background: r.p ? PAIDFILL : DUEFILL, border: r.p ? undefined : { color: ORANGE, width: 1.5 }, ...o },
    sm ? null : Icon(r.p ? "check-circle" : "circle", { font: 17, weight: "semibold", color: r.p ? PAIDINK : ORANGE, style: r.p ? "fill" : undefined }),
    t(sm ? (r.p ? "Paid" : "Not paid") : r.p ? "Paid today" : "Not paid yet", 15, "semibold", { color: r.p ? PAIDINK : ORANGE })));
};
const undoBtn = ctx => round("arrow-bend-up-left", "Undo", "undo", {}, { hidden: !(ctx.state.undo || []).length });
const offBtn = (ctx, s) => quiet("Day off", "off", {}, { hidden: (ctx.state.days || {})[s.td]?.w === false });
const bar = (s, w) => HStack({ spacing: 0, width: w, height: 8, clip: "capsule", background: { color: ink, opacity: 0.15 }, label: "Money got compared with money earned" },
  s.e ? Rectangle({ fill: PAIDFILL, width: w * s.g / s.e, privacy: true }) : null, s.e ? Rectangle({ fill: { light: "#FF7A1A", dark: "#FF7A1A" }, width: w * s.l / s.e, privacy: true }) : null, Spacer({ minLength: 0 }));
const dots = (ctx, s, o) => Dots({ data: [...Array((partsOf(s.first).weekday + 6) % 7).fill(null), ...Array.from({ length: s.n }, (_, i) => { const r = (ctx.state.days || {})[s.first + i]; return !r ? 0 : !r.w ? { light: "#10223A40", dark: "#E8F0F840" } : r.p ? "#4FB3E8" : "#FF7A1A"; })],
  columns: 7, gap: 0.3, shape: "rounded", today: (partsOf(s.first).weekday + 6) % 7 + s.td - s.first, label: "Days of " + s.name, ...o });
const row = (ctx, d, h) => HStack({ spacing: 10, height: h, maxWidth: "infinity" },
  t(sayDay(d.k, ctx.locale), 15, "semibold", { width: 96 }),
  second(d.w ? num(ctx, d.a) + " " + CUR : "Day off", 15, { ...LEFT, ...(d.w ? MINE : {}) }),
  Button({ action: "pay", args: { k: d.k }, hidden: !d.w }, t(d.p ? "Paid" : "Not paid", 13, "semibold", { label: (d.p ? "Paid, " : "Not paid, ") + sayDay(d.k, ctx.locale), color: d.p ? PAIDINK : ORANGE, width: 84, height: 32, textAlign: "center", frameAlign: "center", background: d.p ? PAIDFILL : DUEFILL, cornerRadius: 8 })));

widget = {
  layout: 2,
  initialState: { days: {}, undo: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, s = month(ctx), W = ctx.width, H = ctx.height, col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack({ ...col, padding: { horizontal: 4, top: 4, bottom: 0 } },
      hero("Left to get, " + CUR, compact(ctx, s.l), 34, { color: s.l ? ORANGE : ink, ...MINE }),
      second(s.w + " worked · " + s.o + " off", 13, { margin: { top: 4 } }),
      Spacer({ minLength: 0 }),
      HStack({ spacing: 8, margin: { horizontal: -4 } }, todayBtn(ctx, s, { height: 36, padding: { horizontal: 6 } }, true), undoBtn(ctx)));
    const controls = HStack({ spacing: 8, height: 40, margin: { horizontal: -4, bottom: -4 } }, todayBtn(ctx, s), offBtn(ctx, s), undoBtn(ctx));
    if (f === "medium") return VStack(col,
      HStack({ spacing: 16, align: "top", maxWidth: "infinity", height: 74 },
        VStack({ align: "leading", spacing: 4, width: 156 }, hero("Left to get, " + CUR, num(ctx, s.l), 28, { color: s.l ? ORANGE : ink, minScale: 0.6, ...MINE }), second("Got " + num(ctx, s.g) + " of " + num(ctx, s.e), 15, { minScale: 0.8, ...MINE })),
        VStack({ align: "leading", spacing: 4, maxWidth: "infinity", maxHeight: "infinity" }, second(s.w + " worked · " + s.o + " off", 13), dots(ctx, s, { maxWidth: "infinity", maxHeight: "infinity", frameAlign: "leading" }))),
      Spacer({ minLength: 0 }), controls);
    const wide = f === "extraWide", cw = wide ? (W - 40 - 32) / 2 : W - 40;
    const top = VStack({ align: "leading", spacing: 8, height: 118, maxWidth: "infinity", frameAlign: "topLeading" },
      hero("Left to get in " + s.name, num(ctx, s.l) + " " + CUR, 34, { color: s.l ? ORANGE : ink, minScale: 0.7, ...MINE }),
      bar(s, cw),
      second(count(s.w, "day") + " worked · " + count(s.o, "day") + " off", 15),
      second("Earned " + num(ctx, s.e) + " · got " + num(ctx, s.g), 15, MINE));
    const big = s.list.length > 0 && (f === "extraLarge" || wide), dotsH = 132;
    const listRoom = H - 40 - 118 - 48 - (big && !wide ? dotsH + 16 : 0) - 32, n = Math.max(3, Math.floor(listRoom / 40)), h = listRoom / n;
    const list = s.list.length
      ? List({ id: "days", spacing: 0 }, Header({ height: 32 }, t("Days marked", 17, "semibold", { ...LEFT, minScale: 0.8 })), s.list.map(d => row(ctx, d, wide ? (H - 40 - 32) / Math.floor((H - 72) / 40) : h)))
      : VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading" }, t("Days marked", 17, "semibold", { height: 32 }), dots(ctx, s, { maxWidth: "infinity", maxHeight: "infinity" }));
    if (wide) return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, top, big ? dots(ctx, s, { width: cw, maxHeight: "infinity", margin: { bottom: 16 } }) : Spacer({ minLength: 0 }), controls),
      VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, list));
    return VStack(col, top, big ? dots(ctx, s, { maxWidth: "infinity", height: dotsH, margin: { bottom: 16 } }) : null, list, VStack({ margin: { top: 8 } }, controls));
  },
  leftOut: { small: ["off"] },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = month(ctx); return VStack({ spacing: 0 }, Icon("coins", { font: 15, label: "Left to get" }), Text(compact(ctx, s.l), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const s = month(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Work days", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text("Left " + num(ctx, s.l) + " " + CUR, { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(s.w + " worked · " + s.o + " off", { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => Text("Left to get " + compact(ctx, month(ctx).l) + " " + CUR),
  },
  control: ctx => { const r = (ctx.state.days || {})[today(ctx)]; return { title: "Worked today", value: r?.w ? "Marked" : r ? "Day off" : "Not marked", icon: "briefcase", action: "worked" }; },
  actions: {
    async worked(ctx) { const k = today(ctx); if ((ctx.state.days || {})[k]?.w) return; change(ctx, k, { w: true, a: RATE, p: false }); },
    async off(ctx) { const k = today(ctx); if ((ctx.state.days || {})[k]?.w === false) return; change(ctx, k, { w: false, a: 0, p: false }); },
    async pay(ctx, args) { const k = args?.k ?? today(ctx), r = (ctx.state.days || {})[k]; if (!r?.w) return; change(ctx, k, { ...r, p: !r.p }); },
    async undo(ctx) { const u = [...(ctx.state.undo || [])], last = u.pop(); if (!last) return; const days = { ...(ctx.state.days || {}) }; if (last.prev) days[last.k] = last.prev; else delete days[last.k]; ctx.state.days = days; ctx.state.undo = u; },
  },
};
