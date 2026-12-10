"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

  // src/lib.ts
  var V = {};
  var S = {};
  var E = {};
  var C = {};
  var FONTS = {
    regular: { family: "Roboto", style: "Regular" },
    medium: { family: "Roboto", style: "Medium" },
    semibold: { family: "Roboto", style: "SemiBold" },
    bold: { family: "Roboto", style: "Bold" },
    mono: { family: "Roboto Mono", style: "Regular" },
    monoMedium: { family: "Roboto Mono", style: "Medium" }
  };
  async function loadFonts() {
    for (const key of Object.keys(FONTS)) {
      try {
        await figma.loadFontAsync(FONTS[key]);
      } catch (e) {
        if (key === "semibold") {
          FONTS.semibold = FONTS.medium;
        } else if (key === "monoMedium") {
          FONTS.monoMedium = FONTS.mono;
        } else {
          throw new Error(`Font ${FONTS[key].family} ${FONTS[key].style} is not available`);
        }
      }
    }
  }
  function hex(h, a = 1) {
    const n = parseInt(h.replace("#", ""), 16);
    return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255, a };
  }
  function token(name) {
    const v = V[name];
    if (!v) throw new Error(`Missing token ${name}`);
    return v;
  }
  function paintOf(name) {
    return figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", token(name));
  }
  function fill(n, name) {
    n.fills = name ? [paintOf(name)] : [];
  }
  function stroke(n, name, weight = 1, align = "INSIDE") {
    n.strokes = [paintOf(name)];
    n.strokeWeight = weight;
    n.strokeAlign = align;
  }
  function sides(n, name, s) {
    var _a, _b, _c, _d;
    n.strokes = [paintOf(name)];
    n.strokeAlign = "INSIDE";
    n.strokeTopWeight = (_a = s.t) != null ? _a : 0;
    n.strokeRightWeight = (_b = s.r) != null ? _b : 0;
    n.strokeBottomWeight = (_c = s.b) != null ? _c : 0;
    n.strokeLeftWeight = (_d = s.l) != null ? _d : 0;
  }
  var SPACING = { 4: "Spacing/4", 8: "Spacing/8", 12: "Spacing/12", 16: "Spacing/16", 24: "Spacing/24" };
  var RADIUS = { 4: "Radius/Small", 8: "Radius/Medium", 999: "Radius/Full" };
  function bindNum(n, field2, value, map) {
    const name = map[value];
    if (name && V[name]) n.setBoundVariable(field2, V[name]);
  }
  function radius(n, r) {
    n.cornerRadius = r;
    for (const f of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) {
      bindNum(n, f, r, RADIUS);
    }
  }
  function bindSize(n, field2, name) {
    if (V[name]) n.setBoundVariable(field2, V[name]);
  }
  function configure(f, o) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    f.layoutMode = o.dir === "V" ? "VERTICAL" : "HORIZONTAL";
    f.itemSpacing = (_a = o.gap) != null ? _a : 0;
    if (o.gap) bindNum(f, "itemSpacing", o.gap, SPACING);
    const p = (_b = o.p) != null ? _b : 0;
    const [t, r, b, l] = typeof p === "number" ? [p, p, p, p] : p.length === 2 ? [p[0], p[1], p[0], p[1]] : p;
    f.paddingTop = t;
    f.paddingRight = r;
    f.paddingBottom = b;
    f.paddingLeft = l;
    bindNum(f, "paddingTop", t, SPACING);
    bindNum(f, "paddingRight", r, SPACING);
    bindNum(f, "paddingBottom", b, SPACING);
    bindNum(f, "paddingLeft", l, SPACING);
    f.primaryAxisAlignItems = (_c = o.align) != null ? _c : "MIN";
    f.counterAxisAlignItems = (_d = o.cross) != null ? _d : "MIN";
    f.resize((_e = o.w) != null ? _e : 100, (_f = o.h) != null ? _f : 100);
    f.layoutSizingHorizontal = o.w !== void 0 ? "FIXED" : "HUG";
    f.layoutSizingVertical = o.h !== void 0 ? "FIXED" : "HUG";
    fill(f, (_g = o.fill) != null ? _g : null);
    if (o.radius) radius(f, o.radius);
    if (o.stroke) stroke(f, o.stroke);
    f.clipsContent = (_h = o.clip) != null ? _h : false;
    return f;
  }
  function frame(name, o = {}) {
    const f = figma.createFrame();
    f.name = name;
    return configure(f, o);
  }
  function comp(name, o = {}) {
    const c = figma.createComponent();
    c.name = name;
    return configure(c, o);
  }
  function canvas(name, w, h, fillToken) {
    const f = figma.createFrame();
    f.name = name;
    f.resize(w, h);
    fill(f, fillToken);
    f.clipsContent = true;
    return f;
  }
  function add(parent, child, o = {}) {
    parent.appendChild(child);
    const c = child;
    if (o.fillW) c.layoutSizingHorizontal = "FILL";
    if (o.fillH) c.layoutSizingVertical = "FILL";
    return child;
  }
  function spacer(parent) {
    const s = frame("Spacer", {});
    s.resize(1, 1);
    return add(parent, s, { fillW: parent.layoutMode === "HORIZONTAL", fillH: parent.layoutMode === "VERTICAL" });
  }
  async function text(chars, style, color = "Text/Primary", o = {}) {
    var _a;
    const t = figma.createText();
    const s = S[style];
    t.fontName = s.fontName;
    t.characters = chars;
    await t.setTextStyleIdAsync(s.id);
    fill(t, color);
    t.name = (_a = o.name) != null ? _a : chars.slice(0, 40);
    if (o.align) t.textAlignHorizontal = o.align;
    if (o.w) {
      t.textAutoResize = "HEIGHT";
      t.resize(o.w, t.height);
    }
    return t;
  }
  async function para(parent, chars, style, color = "Text/Primary", name) {
    const t = await text(chars, style, color, { name });
    add(parent, t, { fillW: true });
    t.textAutoResize = "HEIGHT";
    return t;
  }
  function find(root, name) {
    const n = root.findOne((x) => x.name === name);
    if (!n) throw new Error(`Layer "${name}" not found in ${root.name}`);
    return n;
  }
  async function setText(root, name, value) {
    const t = find(root, name);
    if (t.type !== "TEXT") throw new Error(`${name} is not a text layer`);
    t.characters = value;
  }
  function icon(name, size = 20, color = "Text/Secondary") {
    const c = C[`Icon/${name}`];
    if (!c) throw new Error(`Missing icon ${name}`);
    const i = c.createInstance();
    i.name = `Icon/${name}`;
    if (size !== 24) i.rescale(size / 24);
    recolor(i, color);
    return i;
  }
  function recolor(n, color) {
    for (const v of n.findAll((x) => x.type === "VECTOR" || x.type === "BOOLEAN_OPERATION")) {
      fill(v, color);
    }
  }
  function variantSet(name, comps, cols, gap = 16) {
    const set = figma.combineAsVariants(comps, figma.currentPage);
    set.name = name;
    let x = 24, y = 24, rowH = 0, col = 0, maxW = 0;
    for (const c of comps) {
      c.x = x;
      c.y = y;
      rowH = Math.max(rowH, c.height);
      x += c.width + gap;
      maxW = Math.max(maxW, x);
      col++;
      if (col === cols) {
        col = 0;
        x = 24;
        y += rowH + gap;
        rowH = 0;
      }
    }
    const h = col === 0 ? y - gap + 24 : y + rowH + 24;
    set.resizeWithoutConstraints(maxW - gap + 24, h);
    set.strokes = [{ type: "SOLID", color: hex("#9747FF") }];
    set.dashPattern = [6, 4];
    set.strokeWeight = 1;
    set.cornerRadius = 8;
    return set;
  }
  var SMART = (ms = 250, easing = "EASE_OUT") => ({ type: "SMART_ANIMATE", easing: { type: easing }, duration: ms / 1e3 });
  var DISSOLVE = (ms = 200) => ({ type: "DISSOLVE", easing: { type: "EASE_OUT" }, duration: ms / 1e3 });

  // src/tokens.ts
  var COLORS = [
    // [name, hex, alpha, note]
    ["Primary/Main", "#1976D2", 1, "Brand action colour"],
    ["Primary/Dark", "#1565C0"],
    ["Primary/Light", "#42A5F5"],
    ["Primary/Contrast Text", "#FFFFFF"],
    ["Primary/Selected", "#1976D2", 0.08, "Active nav, selected rows"],
    ["Primary/Outline", "#1976D2", 0.5, "Outlined button border"],
    ["Primary/Bg", "#E3F2FD", 1, "Shipped chip, avatars"],
    ["Primary/Text", "#0D47A1"],
    ["Secondary/Main", "#9C27B0"],
    ["Secondary/Contrast Text", "#FFFFFF"],
    ["Background/Default", "#F4F6F8", 1, "App canvas"],
    ["Background/Paper", "#FFFFFF", 1, "Cards, drawers, dialogs"],
    ["Background/Subtle", "#FAFAFA", 1, "Table headers, note bubbles"],
    ["Text/Primary", "#000000", 0.87],
    ["Text/Secondary", "#000000", 0.6],
    ["Text/Disabled", "#000000", 0.38],
    ["Text/Inverse", "#FFFFFF"],
    ["Divider", "#000000", 0.12],
    ["Border/Input", "#000000", 0.23, "Outlined input border"],
    ["Action/Hover", "#000000", 0.04],
    ["Action/Disabled Bg", "#000000", 0.12],
    ["Overlay/Scrim", "#000000", 0.5],
    ["Snackbar/Bg", "#323232"],
    ["Success/Main", "#2E7D32", 1, "Approved / Completed"],
    ["Success/Bg", "#EDF7ED"],
    ["Success/Text", "#1E4620"],
    ["Warning/Main", "#ED6C02", 1, "Pending Approval / $200+ alert"],
    ["Warning/Bg", "#FFF4E5"],
    ["Warning/Text", "#663C00"],
    ["Error/Main", "#D32F2F", 1, "Rejected / Cancelled"],
    ["Error/Outline", "#D32F2F", 0.5],
    ["Error/Bg", "#FDEDED"],
    ["Error/Text", "#5F2120"],
    ["Info/Main", "#0288D1", 1, "Processing"],
    ["Info/Dark", "#01579B"],
    ["Info/Bg", "#E5F6FD"],
    ["Info/Text", "#014361"]
  ];
  var SIZES = [
    ["Spacing/4", 4, ["GAP"]],
    ["Spacing/8", 8, ["GAP"]],
    ["Spacing/12", 12, ["GAP"]],
    ["Spacing/16", 16, ["GAP"]],
    ["Spacing/24", 24, ["GAP"]],
    ["Size/Table Row", 36, ["WIDTH_HEIGHT"]],
    ["Size/Table Header", 40, ["WIDTH_HEIGHT"]],
    ["Size/Input Small", 40, ["WIDTH_HEIGHT"]],
    ["Size/Sidebar", 240, ["WIDTH_HEIGHT"]],
    ["Size/App Bar", 56, ["WIDTH_HEIGHT"]],
    ["Size/Drawer", 520, ["WIDTH_HEIGHT"]],
    ["Size/Dialog", 480, ["WIDTH_HEIGHT"]]
  ];
  var RADII = [["Radius/Small", 4], ["Radius/Medium", 8], ["Radius/Full", 999]];
  var TYPE = [
    { key: "H1", name: "Heading/H1 Page Title", font: "bold", size: 24, lh: 32, sample: "Orders" },
    { key: "H2", name: "Heading/H2 Section", font: "semibold", size: 18, lh: 28, sample: "Refunds awaiting approval" },
    { key: "H3", name: "Heading/H3 Card \xB7 Drawer", font: "semibold", size: 16, lh: 24, sample: "Order ORD-10427" },
    { key: "Body1", name: "Body/Body 1", font: "regular", size: 14, lh: 20, sample: "Refund will be issued to the original payment method." },
    { key: "Body1Strong", name: "Body/Body 1 Strong", font: "medium", size: 14, lh: 20, sample: "Sarah Chen" },
    { key: "Body2", name: "Body/Body 2 \xB7 Table Cell", font: "regular", size: 13, lh: 18, sample: "Dec 8, 2026, 9:42 AM" },
    { key: "Caption", name: "Body/Caption \xB7 Helper", font: "regular", size: 12, lh: 16, sample: "Agent limit: $200.00" },
    { key: "Mono", name: "Mono/ID & Currency", font: "mono", size: 13, lh: 18, sample: "ORD-10427   $1,249.00" },
    { key: "MonoStrong", name: "Mono/Emphasis", font: "monoMedium", size: 14, lh: 20, sample: "$312.40" },
    { key: "Button", name: "Label/Button", font: "medium", size: 14, lh: 20, ls: 0.1, sample: "Approve & Issue Refund" },
    { key: "TableHeader", name: "Label/Table Header", font: "medium", size: 13, lh: 18, sample: "Total Amount" },
    { key: "Chip", name: "Label/Chip", font: "medium", size: 12, lh: 16, sample: "Pending Approval" }
  ];
  async function cleanupTokens() {
    for (const c of await figma.variables.getLocalVariableCollectionsAsync()) {
      if (c.name.startsWith("OpsDesk /")) c.remove();
    }
    const prefixes = ["Heading/", "Body/", "Mono/", "Label/", "Elevation/"];
    for (const s of await figma.getLocalTextStylesAsync()) if (prefixes.some((p) => s.name.startsWith(p))) s.remove();
    for (const s of await figma.getLocalEffectStylesAsync()) if (prefixes.some((p) => s.name.startsWith(p))) s.remove();
  }
  function collection(name) {
    const c = figma.variables.createVariableCollection(name);
    const mode = c.modes[0].modeId;
    c.renameMode(mode, "Light");
    return [c, mode];
  }
  async function buildTokens() {
    var _a;
    const [colors, cm] = collection("OpsDesk / Color");
    for (const [name, h, a] of COLORS) {
      const v = figma.variables.createVariable(name, colors, "COLOR");
      v.setValueForMode(cm, hex(h, a != null ? a : 1));
      V[name] = v;
    }
    const [space, sm] = collection("OpsDesk / Spacing & Size");
    for (const [name, n, scopes] of SIZES) {
      const v = figma.variables.createVariable(name, space, "FLOAT");
      v.setValueForMode(sm, n);
      v.scopes = scopes;
      V[name] = v;
    }
    const [rad, rm] = collection("OpsDesk / Radius");
    for (const [name, n] of RADII) {
      const v = figma.variables.createVariable(name, rad, "FLOAT");
      v.setValueForMode(rm, n);
      v.scopes = ["CORNER_RADIUS"];
      V[name] = v;
    }
    const [typo, tm] = collection("OpsDesk / Typography");
    const sans = figma.variables.createVariable("Font Family/Sans", typo, "STRING");
    sans.setValueForMode(tm, "Roboto");
    sans.scopes = ["FONT_FAMILY"];
    const mono = figma.variables.createVariable("Font Family/Mono", typo, "STRING");
    mono.setValueForMode(tm, "Roboto Mono");
    mono.scopes = ["FONT_FAMILY"];
    V["Font Family/Sans"] = sans;
    V["Font Family/Mono"] = mono;
    for (const t of TYPE) {
      const size = figma.variables.createVariable(`Font Size/${t.name.split("/")[1]}`, typo, "FLOAT");
      size.setValueForMode(tm, t.size);
      size.scopes = ["FONT_SIZE"];
      const s = figma.createTextStyle();
      s.name = t.name;
      s.fontName = FONTS[t.font];
      s.fontSize = t.size;
      s.lineHeight = { unit: "PIXELS", value: t.lh };
      s.letterSpacing = { unit: "PIXELS", value: (_a = t.ls) != null ? _a : 0 };
      s.setBoundVariable("fontSize", size);
      s.setBoundVariable("fontFamily", t.font.startsWith("mono") ? mono : sans);
      S[t.key] = s;
    }
    const shadow = (y, blur, a) => ({
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a },
      offset: { x: 0, y },
      radius: blur,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    });
    const effects = [
      ["Elevation/0 Flat", [], "Default. Use 1px Divider borders instead of shadows."],
      ["Elevation/1 Toast", [shadow(3, 8, 0.2)], "Snackbars"],
      ["Elevation/2 Drawer", [shadow(8, 24, 0.12)], "Right-side drawers"],
      ["Elevation/3 Dialog", [shadow(12, 32, 0.18)], "Centered dialogs"]
    ];
    for (const [name, fx, desc] of effects) {
      const e = figma.createEffectStyle();
      e.name = name;
      e.effects = fx;
      e.description = desc;
      E[name.split(" ")[0].replace("Elevation/", "")] = e;
    }
  }
  async function section(title, desc, w = 1360) {
    const f = frame(title, { dir: "V", gap: 24, p: 40, w, fill: "Background/Paper", radius: 8, stroke: "Divider" });
    add(f, await text(title, "H2"));
    await para(f, desc, "Body1", "Text/Secondary");
    return f;
  }
  async function renderTokensPage(page) {
    var _a;
    const root = canvas("Theme & Tokens", 1440, 100, "Background/Default");
    page.appendChild(root);
    const col = frame("Sheet", { dir: "V", gap: 40, p: 40, w: 1440 });
    root.appendChild(col);
    const head = frame("Header", { dir: "V", gap: 8 });
    add(head, await text("OpsDesk \u2014 Theme & Tokens", "H1"));
    add(head, await text("Single source of truth for every screen. Values follow Material UI defaults on an 8px grid. Edit the Variables, not the layers.", "Body1", "Text/Secondary"));
    add(col, head);
    const colors = await section("Color", "Palette and semantic status colours (OpsDesk / Color collection). Status chips and alerts use the Bg + Text pairs, which pass WCAG 2.2 AA contrast.");
    const groups = /* @__PURE__ */ new Map();
    for (const c of COLORS) {
      const g = c[0].includes("/") ? c[0].split("/")[0] : "Other";
      groups.set(g, [...(_a = groups.get(g)) != null ? _a : [], c]);
    }
    for (const [g, list] of groups) {
      const row2 = frame(`Group/${g}`, { dir: "V", gap: 12, w: 1280 });
      add(row2, await text(g, "Body1Strong"));
      const sw = frame("Swatches", { gap: 16, w: 1280 });
      sw.layoutWrap = "WRAP";
      sw.counterAxisSpacing = 16;
      for (const [name, h, a, note2] of list) {
        const card = frame(name, { dir: "V", gap: 4, w: 150 });
        const chip2 = frame("Swatch", { w: 150, h: 56, radius: 8, stroke: "Divider" });
        fill(chip2, name);
        add(card, chip2);
        add(card, await text(name.split("/").slice(1).join("/") || name, "Body2"));
        add(card, await text(`${h}${a !== void 0 && a < 1 ? ` \xB7 ${Math.round(a * 100)}%` : ""}`, "Mono", "Text/Secondary"));
        if (note2) await para(card, note2, "Caption", "Text/Secondary");
        add(sw, card);
      }
      add(row2, sw, { fillW: true });
      add(colors, row2, { fillW: true });
    }
    add(col, colors);
    const typo = await section("Typography", "Roboto for UI text, Roboto Mono for IDs and currency so digits line up in columns (tabular). Sizes are bound to the OpsDesk / Typography collection.");
    for (const t of TYPE) {
      const row2 = frame(t.name, { gap: 24, cross: "CENTER" });
      const meta = frame("Meta", { dir: "V", gap: 2, w: 280 });
      add(meta, await text(t.name, "Body1Strong"));
      add(meta, await text(`${FONTS[t.font].family} ${FONTS[t.font].style} \xB7 ${t.size}/${t.lh}`, "Caption", "Text/Secondary"));
      add(row2, meta);
      add(row2, await text(t.sample, t.key));
      add(typo, row2, { fillW: true });
    }
    add(col, typo);
    const sp = await section("Spacing, Density & Radius", 'Spacing variables bind to Auto Layout padding and gaps. Tables are compact (36px rows, 40px header); inputs are MUI size="small" (40px).');
    const bars = frame("Spacing", { gap: 32, cross: "MAX" });
    for (const [name, n] of SIZES.filter((s) => s[0].startsWith("Spacing"))) {
      const b = frame(name, { dir: "V", gap: 8, cross: "CENTER" });
      const box = frame("Box", { w: n, h: n });
      fill(box, "Primary/Main");
      add(b, box);
      add(b, await text(`${n}px`, "Caption", "Text/Secondary"));
      add(bars, b);
    }
    add(sp, bars);
    const sizes = frame("Sizes", { gap: 16, w: 1280 });
    sizes.layoutWrap = "WRAP";
    sizes.counterAxisSpacing = 12;
    for (const [name, n] of SIZES.filter((s) => s[0].startsWith("Size"))) {
      const pill = frame(name, { gap: 8, p: [8, 12], radius: 4, stroke: "Divider" });
      add(pill, await text(name.replace("Size/", ""), "Body2"));
      add(pill, await text(`${n}px`, "Mono", "Primary/Main"));
      add(sizes, pill);
    }
    add(sp, sizes, { fillW: true });
    const radii = frame("Radii", { gap: 24 });
    for (const [name, r] of RADII) {
      const b = frame(name, { dir: "V", gap: 8, cross: "CENTER" });
      const box = frame("Box", { w: 96, h: 48, stroke: "Primary/Main" });
      radius(box, r === 999 ? 24 : r);
      fill(box, "Primary/Selected");
      add(b, box);
      add(b, await text(`${name.replace("Radius/", "")} \xB7 ${r === 999 ? "pill" : `${r}px`}`, "Caption", "Text/Secondary"));
      add(radii, b);
    }
    add(sp, radii);
    await para(sp, "Radius: 4px for inputs and buttons, 8px for cards and dialogs, pill for status chips. Borders: 1px Divider instead of heavy shadows.", "Body2", "Text/Secondary");
    add(col, sp);
    const el = await section("Elevation", "Flat by default. Shadows only lift temporary surfaces above the page.");
    const els = frame("Elevations", { gap: 32 });
    for (const key of ["0", "1", "2", "3"]) {
      const style = E[key];
      const b = frame(style.name, { dir: "V", gap: 12, cross: "CENTER" });
      const box = frame("Surface", { w: 160, h: 96, radius: 8, fill: "Background/Paper" });
      if (key === "0") stroke(box, "Divider");
      await box.setEffectStyleIdAsync(style.id);
      add(b, box);
      add(b, await text(style.name.replace("Elevation/", ""), "Body2"));
      add(b, await text(style.description, "Caption", "Text/Secondary", { w: 160, align: "CENTER" }));
      add(els, b);
    }
    add(el, els);
    add(col, el);
    col.layoutSizingVertical = "HUG";
    root.resize(1440, col.height);
  }

  // src/data.ts
  var USERS = {
    agent: { name: "Maya Patel", role: "Agent", initials: "MP" },
    supervisor: { name: "Daniel Brooks", role: "Supervisor", initials: "DB" }
  };
  var AGENT_LIMIT = "$200.00";
  var ORDERS = [
    { id: "ORD-10427", customer: "Sarah Chen", status: "Processing", created: "Dec 8, 2026, 9:42 AM", total: "$312.40" },
    { id: "ORD-10426", customer: "Marcus Johnson", status: "Pending", created: "Dec 8, 2026, 9:15 AM", total: "$84.99" },
    { id: "ORD-10425", customer: "Priya Raman", status: "Shipped", created: "Dec 8, 2026, 8:03 AM", total: "$1,249.00" },
    { id: "ORD-10424", customer: "Diego Alvarez", status: "Delivered", created: "Dec 7, 2026, 6:51 PM", total: "$56.25" },
    { id: "ORD-10423", customer: "Emily Novak", status: "Pending", created: "Dec 7, 2026, 4:20 PM", total: "$432.10" },
    { id: "ORD-10422", customer: "Kwame Mensah", status: "Cancelled", created: "Dec 7, 2026, 2:38 PM", total: "$78.00" },
    { id: "ORD-10421", customer: "Hannah Schultz", status: "Processing", created: "Dec 7, 2026, 11:09 AM", total: "$219.75" },
    { id: "ORD-10420", customer: "Tom\xE1s Ortega", status: "Shipped", created: "Dec 6, 2026, 5:47 PM", total: "$645.30" },
    { id: "ORD-10419", customer: "Aisha Bello", status: "Delivered", created: "Dec 6, 2026, 1:12 PM", total: "$27.40" },
    { id: "ORD-10418", customer: "Liam O'Connor", status: "Pending", created: "Dec 6, 2026, 10:30 AM", total: "$158.60" },
    { id: "ORD-10417", customer: "Sarah Chen", status: "Delivered", created: "Dec 5, 2026, 3:55 PM", total: "$96.00" },
    { id: "ORD-10416", customer: "Marcus Johnson", status: "Pending", created: "Dec 5, 2026, 9:01 AM", total: "$310.00" }
  ];
  var ORDERS_TOTAL_COUNT = 128;
  var CUSTOMERS = [
    { name: "Sarah Chen", email: "sarah.chen@northwind.io", orders: "7", ltv: "$1,842.60", last: "Dec 8, 2026" },
    { name: "Marcus Johnson", email: "marcus.j@brightline.co", orders: "12", ltv: "$2,310.45", last: "Dec 8, 2026" },
    { name: "Priya Raman", email: "priya.raman@lumen.dev", orders: "4", ltv: "$3,980.00", last: "Dec 8, 2026" },
    { name: "Diego Alvarez", email: "dalvarez@harborgoods.com", orders: "9", ltv: "$764.15", last: "Dec 7, 2026" },
    { name: "Emily Novak", email: "emily.novak@fernway.org", orders: "3", ltv: "$1,105.30", last: "Dec 7, 2026" },
    { name: "Kwame Mensah", email: "kwame@mensahstudio.com", orders: "6", ltv: "$498.90", last: "Dec 7, 2026" },
    { name: "Hannah Schultz", email: "h.schultz@alpinecraft.de", orders: "2", ltv: "$339.75", last: "Dec 7, 2026" },
    { name: "Tom\xE1s Ortega", email: "tomas.ortega@solmail.mx", orders: "5", ltv: "$1,927.80", last: "Dec 6, 2026" },
    { name: "Aisha Bello", email: "aisha.bello@kanoworks.ng", orders: "11", ltv: "$612.40", last: "Dec 6, 2026" },
    { name: "Liam O'Connor", email: "liam.oconnor@cliffside.ie", orders: "1", ltv: "$158.60", last: "Dec 6, 2026" }
  ];
  var FOCUS = {
    order: ORDERS[0],
    email: "sarah.chen@northwind.io",
    customerStats: "7 orders \xB7 Lifetime value $1,842.60",
    lineItems: [
      { name: "Ergonomic Office Chair", qty: "1", unit: "$189.00", subtotal: "$189.00" },
      { name: "Monitor Arm, Dual", qty: "1", unit: "$79.90", subtotal: "$79.90" },
      { name: "USB-C Docking Station", qty: "1", unit: "$43.50", subtotal: "$43.50" }
    ],
    existingRefund: { id: "RF-3004", amount: "$12.00", reason: "Shipping delay credit", status: "Approved", meta: "Maya Patel \xB7 Dec 8, 11:20 AM" },
    notes: [
      { body: "Monitor arm arrived with a bent clamp. Customer sent photos by email.", meta: "Maya Patel \xB7 Dec 8, 2:18 PM" },
      { body: "Customer called about the chair delivery date. Advised 3\u20135 business days.", meta: "Maya Patel \xB7 Dec 8, 10:05 AM" }
    ],
    newNote: { body: "Offered a refund for the bent monitor arm clamp. Customer accepted.", meta: "Maya Patel \xB7 Just now" },
    smallRefund: { id: "RF-3017", amount: "79.90", amountFmt: "$79.90", reason: "Damaged on arrival", note: "Bent clamp on monitor arm, photos in support notes." },
    largeRefund: { id: "RF-3018", amount: "245.00", amountFmt: "$245.00", reason: "Item not as described", note: "Chair base cracked on arrival; customer requests refund." }
  };
  var QUEUE = [
    { id: "RF-3018", order: "ORD-10427", agent: "Maya Patel", amount: "$245.00", reason: "Item not as described", submitted: "Dec 9, 10:02 AM" },
    { id: "RF-3015", order: "ORD-10398", agent: "Maya Patel", amount: "$289.99", reason: "Wrong item shipped", submitted: "Dec 8, 2:02 PM" },
    { id: "RF-3012", order: "ORD-10371", agent: "Maya Patel", amount: "$412.50", reason: "Cancelled after shipment", submitted: "Dec 7, 5:30 PM" }
  ];
  var AUDIT_APPROVAL = {
    ts: "Dec 9, 2026 10:14:07",
    actor: "Daniel Brooks",
    role: "Supervisor",
    action: "Refund Approved",
    target: "RF-3018",
    details: "Approved $245.00 refund on ORD-10427 (over Agent limit)"
  };
  var AUDIT = [
    { ts: "Dec 9, 2026 10:02:31", actor: "Maya Patel", role: "Agent", action: "Refund Requested", target: "RF-3018", details: "$245.00 on ORD-10427 exceeds $200.00 limit; sent for approval" },
    { ts: "Dec 9, 2026 09:58:12", actor: "Maya Patel", role: "Agent", action: "Note Added", target: "ORD-10427", details: "Offered a refund for the bent monitor arm clamp" },
    { ts: "Dec 8, 2026 16:40:55", actor: "Daniel Brooks", role: "Supervisor", action: "Refund Rejected", target: "RF-3010", details: "$310.00 on ORD-10355; duplicate request" },
    { ts: "Dec 8, 2026 15:21:09", actor: "Maya Patel", role: "Agent", action: "Status Updated", target: "ORD-10412", details: "Processing \u2192 Shipped" },
    { ts: "Dec 8, 2026 14:02:44", actor: "Maya Patel", role: "Agent", action: "Refund Requested", target: "RF-3015", details: "$289.99 on ORD-10398 exceeds $200.00 limit; sent for approval" },
    { ts: "Dec 8, 2026 11:47:30", actor: "Daniel Brooks", role: "Supervisor", action: "Refund Approved", target: "RF-3011", details: "Approved $215.00 refund on ORD-10360" },
    { ts: "Dec 8, 2026 11:20:16", actor: "Maya Patel", role: "Agent", action: "Refund Issued", target: "RF-3004", details: "$12.00 on ORD-10427 (within Agent limit)" },
    { ts: "Dec 7, 2026 17:30:18", actor: "Maya Patel", role: "Agent", action: "Refund Requested", target: "RF-3012", details: "$412.50 on ORD-10371 exceeds $200.00 limit; sent for approval" },
    { ts: "Dec 7, 2026 16:05:51", actor: "Maya Patel", role: "Agent", action: "Status Updated", target: "ORD-10371", details: "Shipped \u2192 Cancelled" },
    { ts: "Dec 7, 2026 10:44:02", actor: "Maya Patel", role: "Agent", action: "Refund Issued", target: "RF-3009", details: "$35.00 on ORD-10388 (within Agent limit)" }
  ];
  var CUSTOMER_HISTORY = [
    { id: "ORD-10427", status: "Processing", date: "Dec 8, 2026", total: "$312.40" },
    { id: "ORD-10417", status: "Delivered", date: "Dec 5, 2026", total: "$96.00" },
    { id: "ORD-10301", status: "Delivered", date: "Nov 18, 2026", total: "$418.20" },
    { id: "ORD-10244", status: "Delivered", date: "Nov 2, 2026", total: "$264.75" }
  ];

  // src/components.ts
  var BTN = {};
  var CHIP = {};
  var TF = {};
  var ALERT = {};
  var SNACK = {};
  var AVATAR = {};
  var NAV = {};
  var SIDEBAR = {};
  var APPBAR = {};
  var HCELL = {};
  var HEADER = {};
  var ROW = {};
  var TOOLBAR = {};
  var DRAWER = {};
  var DIALOG = {};
  var MISC = {};
  var cursorY = 0;
  async function put(node, title, note2) {
    const label = frame(`Label/${title}`, { dir: "V", gap: 4, w: 1200 });
    add(label, await text(title, "H2"));
    await para(label, note2, "Body2", "Text/Secondary");
    label.x = 0;
    label.y = cursorY;
    node.x = 0;
    node.y = cursorY + label.height + 16;
    cursorY = node.y + node.height + 120;
  }
  var ICONS = {
    search: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    arrow_drop_down: "M7 10l5 5 5-5z",
    close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
    check_circle: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
    info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
    error: "M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z",
    arrow_downward: "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z",
    unfold_more: "M12 5.83L15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z",
    chevron_left: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
    chevron_right: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    calendar: "M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z",
    orders: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z",
    refunds: "M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z",
    people: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
    history: "M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    download: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
    more_vert: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
  };
  async function buildIcons() {
    const row2 = frame("Icons", { gap: 16, p: 24, w: 1200, fill: "Background/Paper", radius: 8, stroke: "Divider" });
    row2.layoutSizingVertical = "HUG";
    row2.layoutWrap = "WRAP";
    for (const [name, d] of Object.entries(ICONS)) {
      const svg = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#000000"/></svg>`);
      const c = figma.createComponentFromNode(svg);
      c.name = `Icon/${name}`;
      c.fills = [];
      for (const v of c.findAll((x) => x.type === "VECTOR")) {
        fill(v, "Text/Secondary");
        v.constraints = { horizontal: "SCALE", vertical: "SCALE" };
      }
      C[c.name] = c;
      add(row2, c);
    }
    return row2;
  }
  var BTN_STYLE = {
    Contained: { fill: "Primary/Main", text: "Primary/Contrast Text" },
    Outlined: { stroke: "Primary/Outline", text: "Primary/Main" },
    Text: { text: "Primary/Main" },
    Success: { fill: "Success/Main", text: "Text/Inverse" },
    "Error Outlined": { stroke: "Error/Outline", text: "Error/Main" },
    Disabled: { fill: "Action/Disabled Bg", text: "Text/Disabled" }
  };
  async function buildButtons() {
    const comps = [];
    for (const size of ["Medium", "Small"]) {
      for (const type of Object.keys(BTN_STYLE)) {
        const st = BTN_STYLE[type];
        const h = size === "Medium" ? 36 : 30;
        const c = comp(`Type=${type}, Size=${size}`, { gap: 8, p: [0, size === "Medium" ? 16 : 12], h, cross: "CENTER", align: "CENTER", radius: 4 });
        if (st.fill) fill(c, st.fill);
        if (st.stroke) stroke(c, st.stroke);
        const t = await text(size === "Medium" ? "Button" : "Small", "Button", st.text, { name: "Label" });
        if (size === "Small") t.fontSize = 13;
        add(c, t);
        BTN[`${type}/${size}`] = c;
        comps.push(c);
      }
    }
    return variantSet("MUI/Button", comps, 6);
  }
  async function btn(type, size, label, name) {
    const i = BTN[`${type}/${size}`].createInstance();
    await setText(i, "Label", label);
    i.name = name != null ? name : label;
    return i;
  }
  var ORDER_CHIPS = [["Pending", "Warning"], ["Processing", "Info"], ["Shipped", "Primary"], ["Delivered", "Success"], ["Cancelled", "Error"]];
  var REFUND_CHIPS = [["Approved", "Success"], ["Pending Approval", "Warning"], ["Rejected", "Error"]];
  async function chipSet(name, list) {
    const comps = [];
    for (const [status, tone] of list) {
      const c = comp(`Status=${status}`, { gap: 6, p: [0, 10], h: 24, cross: "CENTER", radius: 999, fill: `${tone}/Bg` });
      const dot = figma.createEllipse();
      dot.name = "Dot";
      dot.resize(8, 8);
      fill(dot, `${tone}/Main`);
      add(c, dot);
      add(c, await text(status, "Chip", `${tone}/Text`, { name: "Label" }));
      CHIP[status] = c;
      comps.push(c);
    }
    return variantSet(name, comps, list.length);
  }
  function chip(status) {
    const i = CHIP[status].createInstance();
    i.name = "Chip";
    return i;
  }
  async function buildTextFields() {
    const comps = [];
    const types = ["Text", "Currency", "Select", "Date", "Search", "Multiline"];
    const sample = {
      Text: ["Label", "Value"],
      Currency: ["Refund amount", "0.00"],
      Select: ["Reason", "Select a reason"],
      Date: ["Date range", "Dec 1 \u2013 Dec 9, 2026"],
      Search: ["Search", "Search\u2026"],
      Multiline: ["Internal note", "Add context for the audit log"]
    };
    for (const state of ["Default", "Focused", "Warning"]) {
      for (const type of types) {
        const c = comp(`Type=${type}, State=${state}`, { dir: "V", gap: 4, w: 280 });
        add(c, await text(sample[type][0], "Caption", state === "Focused" ? "Primary/Main" : state === "Warning" ? "Warning/Text" : "Text/Secondary", { name: "Label" }));
        const multi = type === "Multiline";
        const box = frame("Box", { gap: 8, p: multi ? [10, 12] : [0, 12], h: multi ? 88 : 40, cross: multi ? "MIN" : "CENTER", radius: 4, fill: "Background/Paper" });
        if (!multi) bindSize(box, "height", "Size/Input Small");
        if (state === "Default") stroke(box, "Border/Input");
        else stroke(box, state === "Focused" ? "Primary/Main" : "Warning/Main", 2);
        add(c, box, { fillW: true });
        if (type === "Search") add(box, icon("search", 20));
        if (type === "Currency") add(box, await text("$", "Mono", "Text/Secondary", { name: "Prefix" }));
        const v = await text(sample[type][1], type === "Currency" ? "Mono" : "Body1", "Text/Primary", { name: "Value" });
        add(box, v, { fillW: true });
        if (multi) v.textAutoResize = "HEIGHT";
        if (type === "Select") add(box, icon("arrow_drop_down", 24));
        if (type === "Date") add(box, icon("calendar", 18));
        if (state === "Warning") add(box, icon("warning", 18, "Warning/Main"));
        const helper = await text("Helper text", "Caption", state === "Warning" ? "Warning/Text" : "Text/Secondary", { name: "Helper" });
        add(c, helper);
        helper.visible = state === "Warning";
        TF[`${type}/${state}`] = c;
        comps.push(c);
      }
    }
    return variantSet("MUI/TextField/Small", comps, 6);
  }
  async function field(type, state, label, value, o = {}) {
    var _a;
    const i = TF[`${type}/${state}`].createInstance();
    i.name = (_a = o.name) != null ? _a : `Field/${label != null ? label : type}`;
    const l = find(i, "Label");
    if (label === null) l.visible = false;
    else l.characters = label;
    const v = find(i, "Value");
    v.characters = value;
    if (o.placeholder) fill(v, "Text/Secondary");
    if (o.helper) {
      const h = find(i, "Helper");
      h.characters = o.helper;
      h.visible = true;
    }
    return i;
  }
  var SEVERITY = { Warning: "warning", Info: "info", Success: "check_circle", Error: "error" };
  async function buildAlerts() {
    const comps = [];
    for (const sev of Object.keys(SEVERITY)) {
      const c = comp(`Severity=${sev}`, { gap: 12, p: [12, 16], w: 432, radius: 4, fill: `${sev}/Bg` });
      add(c, icon(SEVERITY[sev], 22, `${sev}/Main`));
      const body = frame("Content", { dir: "V", gap: 2 });
      add(c, body, { fillW: true });
      add(body, await text("Alert title", "Body1Strong", `${sev}/Text`, { name: "Title" }), { fillW: true });
      await para(body, "Supporting message for this alert.", "Body2", `${sev}/Text`, "Message");
      ALERT[sev] = c;
      comps.push(c);
    }
    return variantSet("MUI/Alert", comps, 2);
  }
  async function alert(sev, title, message) {
    const i = ALERT[sev].createInstance();
    i.name = `Alert/${sev}`;
    await setText(i, "Title", title);
    await setText(i, "Message", message);
    return i;
  }
  async function buildSnackbars() {
    const comps = [];
    for (const [sev, bg, ic] of [["Success", "Success/Main", "check_circle"], ["Info", "Info/Dark", "info"]]) {
      const c = comp(`Severity=${sev}`, { gap: 12, p: [12, 16], cross: "CENTER", radius: 4, fill: bg });
      await c.setEffectStyleIdAsync(E["1"].id);
      add(c, icon(ic, 20, "Text/Inverse"));
      add(c, await text("Snackbar message", "Body1", "Text/Inverse", { name: "Message" }));
      add(c, icon("close", 18, "Text/Inverse"));
      SNACK[sev] = c;
      comps.push(c);
    }
    return variantSet("MUI/Snackbar", comps, 2);
  }
  async function toast(sev, message) {
    const i = SNACK[sev].createInstance();
    i.name = "Toast";
    await setText(i, "Message", message);
    return i;
  }
  async function buildAvatars() {
    const comps = [];
    for (const [size, px] of [["Small", 28], ["Medium", 40]]) {
      const c = comp(`Size=${size}`, { w: px, h: px, align: "CENTER", cross: "CENTER", radius: 999, fill: "Primary/Bg" });
      add(c, await text("MP", size === "Small" ? "Chip" : "Body1Strong", "Primary/Text", { name: "Initials" }));
      AVATAR[size] = c;
      comps.push(c);
    }
    return variantSet("MUI/Avatar", comps, 2);
  }
  async function avatar(size, initials) {
    const i = AVATAR[size].createInstance();
    i.name = "Avatar";
    await setText(i, "Initials", initials);
    return i;
  }
  var NAV_ITEMS = [["Orders", "orders"], ["Refunds Queue", "refunds"], ["Customers", "people"], ["Audit Log", "history"]];
  async function buildNavItems() {
    const comps = [];
    for (const state of ["Default", "Active"]) {
      const active = state === "Active";
      const c = comp(`State=${state}`, { gap: 12, p: [0, 12], w: 224, h: 40, cross: "CENTER", radius: 4, fill: active ? "Primary/Selected" : null });
      const ic = icon("orders", 20, active ? "Primary/Main" : "Text/Secondary");
      ic.name = "Icon";
      add(c, ic);
      add(c, await text("Orders", active ? "Body1Strong" : "Body1", active ? "Primary/Main" : "Text/Primary", { name: "Label" }));
      NAV[state] = c;
      comps.push(c);
    }
    return variantSet("App/NavItem", comps, 2);
  }
  async function buildSidebars() {
    const comps = [];
    for (const [activeNav] of NAV_ITEMS) {
      const c = comp(`Active=${activeNav}`, { dir: "V", w: 240, h: 900, fill: "Background/Paper" });
      bindSize(c, "width", "Size/Sidebar");
      sides(c, "Divider", { r: 1 });
      const brand = frame("Brand", { gap: 12, p: [0, 20], h: 56, cross: "CENTER" });
      sides(brand, "Divider", { b: 1 });
      const logo2 = frame("Logo", { w: 28, h: 28, align: "CENTER", cross: "CENTER", radius: 4, fill: "Primary/Main" });
      add(logo2, await text("O", "Body1Strong", "Primary/Contrast Text"));
      add(brand, logo2);
      add(brand, await text("OpsDesk", "H3"));
      add(c, brand, { fillW: true });
      const nav = frame("Nav", { dir: "V", gap: 4, p: [12, 8] });
      for (const [label, ic] of NAV_ITEMS) {
        const active = label === activeNav;
        const i = NAV[active ? "Active" : "Default"].createInstance();
        i.name = `Nav/${label}`;
        await setText(i, "Label", label);
        const iconInst = find(i, "Icon");
        iconInst.swapComponent(C[`Icon/${ic}`]);
        recolor(iconInst, active ? "Primary/Main" : "Text/Secondary");
        add(nav, i);
      }
      add(c, nav, { fillW: true });
      spacer(c);
      const foot = frame("Footer", { p: [16, 20] });
      add(foot, await text("OpsDesk \xB7 Prototype v0.1", "Caption", "Text/Secondary"));
      add(c, foot, { fillW: true });
      SIDEBAR[activeNav] = c;
      comps.push(c);
    }
    return variantSet("App/Sidebar", comps, 4, 24);
  }
  async function buildAppBars() {
    const comps = [];
    for (const role of ["Agent", "Supervisor"]) {
      const c = comp(`Role=${role}`, { gap: 16, p: [0, 24], w: 1200, h: 56, cross: "CENTER", fill: "Background/Paper" });
      bindSize(c, "height", "Size/App Bar");
      sides(c, "Divider", { b: 1 });
      const s = await field("Search", "Default", null, "Search orders, customers, refunds\u2026", { placeholder: true, name: "GlobalSearch" });
      add(c, s);
      s.resize(360, s.height);
      spacer(c);
      const switcher = frame("RoleSwitcher", { gap: 8, cross: "CENTER" });
      add(switcher, await text("Viewing as", "Caption", "Text/Secondary"));
      const seg = frame("Segments", { radius: 4, stroke: "Border/Input", clip: true });
      for (const r of ["Agent", "Supervisor"]) {
        const on = r === role;
        const s2 = frame(`Role/${r}`, { gap: 6, p: [6, 12], cross: "CENTER", fill: on ? "Primary/Selected" : null });
        if (r === "Agent") sides(s2, "Border/Input", { r: 1 });
        if (on) add(s2, icon("check_circle", 16, "Primary/Main"));
        add(s2, await text(r, on ? "Body1Strong" : "Body1", on ? "Primary/Main" : "Text/Secondary"));
        add(seg, s2);
      }
      add(switcher, seg);
      add(c, switcher);
      const user = USERS[role === "Agent" ? "agent" : "supervisor"];
      const badge = frame("UserBadge", { gap: 8, cross: "CENTER" });
      add(badge, await avatar("Small", user.initials));
      const who = frame("Who", { dir: "V" });
      add(who, await text(user.name, "Body1Strong"));
      add(who, await text(user.role, "Caption", "Text/Secondary"));
      add(badge, who);
      add(c, badge);
      APPBAR[role] = c;
      comps.push(c);
    }
    return variantSet("App/AppBar", comps, 1, 24);
  }
  var COLS = {
    Orders: [
      { key: "id", label: "Order ID", w: 140, kind: "mono", sort: "None" },
      { key: "customer", label: "Customer", w: 240, kind: "text", sort: "None" },
      { key: "status", label: "Status", w: 180, kind: "chip", sort: "None" },
      { key: "created", label: "Created Date", w: 220, kind: "text", sort: "Desc" },
      { key: "total", label: "Total Amount", w: 160, kind: "mono", right: true, sort: "None" },
      { key: "actions", label: "Actions", kind: "orderActions", right: true }
    ],
    Customers: [
      { key: "name", label: "Name", w: 240, kind: "strong", sort: "None" },
      { key: "email", label: "Email", w: 300, kind: "text", sort: "None" },
      { key: "orders", label: "Total Orders", w: 140, kind: "text", right: true, sort: "None" },
      { key: "ltv", label: "Lifetime Value", w: 180, kind: "mono", right: true, sort: "None" },
      { key: "last", label: "Last Order Date", w: 180, kind: "text", sort: "Desc" },
      { key: "open", label: "", kind: "chevron", right: true }
    ],
    Refunds: [
      { key: "id", label: "Refund ID", w: 110, kind: "mono", sort: "None" },
      { key: "order", label: "Order ID", w: 120, kind: "mono", sort: "None" },
      { key: "agent", label: "Requesting Agent", w: 160, kind: "text", sort: "None" },
      { key: "amount", label: "Amount", w: 130, kind: "monoWarn", right: true, sort: "Desc" },
      { key: "reason", label: "Reason", w: 220, kind: "text", sort: "None" },
      { key: "status", label: "Status", w: 170, kind: "chip", sort: "None" },
      { key: "actions", label: "Actions", kind: "queueActions", right: true }
    ],
    Audit: [
      { key: "ts", label: "Timestamp", w: 200, kind: "mono", sort: "Desc" },
      { key: "actor", label: "Actor", w: 240, kind: "actor", sort: "None" },
      { key: "action", label: "Action Type", w: 180, kind: "strong", sort: "None" },
      { key: "target", label: "Target ID", w: 130, kind: "mono", sort: "None" },
      { key: "details", label: "Details", kind: "text" }
    ]
  };
  async function buildHeaderCells() {
    const comps = [];
    for (const sort of ["None", "Desc"]) {
      for (const align of ["Left", "Right"]) {
        const c = comp(`Sort=${sort}, Align=${align}`, { gap: 4, p: [0, 16], w: 160, h: 40, cross: "CENTER", align: align === "Right" ? "MAX" : "MIN" });
        const lbl = await text("Column", "TableHeader", "Text/Secondary", { name: "Label" });
        const ic = icon(sort === "Desc" ? "arrow_downward" : "unfold_more", 16, sort === "Desc" ? "Text/Primary" : "Text/Disabled");
        ic.name = "SortIcon";
        if (align === "Right") {
          add(c, ic);
          add(c, lbl);
        } else {
          add(c, lbl);
          add(c, ic);
        }
        HCELL[`${sort}/${align}`] = c;
        comps.push(c);
      }
    }
    return variantSet("DataGrid/HeaderCell", comps, 4);
  }
  async function buildHeader(table) {
    const c = comp(`DataGrid/Header/${table}`, { w: 1152, h: 40, cross: "CENTER", fill: "Background/Subtle" });
    bindSize(c, "height", "Size/Table Header");
    sides(c, "Divider", { b: 1 });
    for (const col of COLS[table]) {
      if (!col.sort) {
        const cell2 = frame(`Header/${col.key}`, { p: [0, 16], h: 40, cross: "CENTER", align: col.right ? "MAX" : "MIN" });
        add(cell2, await text(col.label || " ", "TableHeader", "Text/Secondary", { name: "Label" }));
        add(c, cell2, { fillW: true });
        continue;
      }
      const i = HCELL[`${col.sort}/${col.right ? "Right" : "Left"}`].createInstance();
      i.name = `Header/${col.key}`;
      await setText(i, "Label", col.label);
      add(c, i);
      if (col.w) i.resize(col.w, 40);
      else i.layoutSizingHorizontal = "FILL";
    }
    HEADER[table] = c;
    return c;
  }
  async function cell(row2, col, state) {
    var _a;
    const f = frame(`Cell/${col.key}`, { gap: 6, p: [0, 16], w: col.w, h: 36, cross: "CENTER", align: col.right ? "MAX" : "MIN" });
    add(row2, f, col.w ? {} : { fillW: true });
    const sample = { id: "ID-0000", status: "Pending" };
    switch (col.kind) {
      case "text":
        add(f, await text(col.label, "Body2", "Text/Primary", { name: col.key }));
        break;
      case "strong":
        add(f, await text(col.label, "Body1Strong", "Text/Primary", { name: col.key }));
        break;
      case "mono":
        add(f, await text((_a = sample[col.key]) != null ? _a : "$0.00", "Mono", "Text/Primary", { name: col.key }));
        break;
      case "monoWarn":
        add(f, icon("warning", 16, "Warning/Main"));
        add(f, await text("$0.00", "MonoStrong", "Text/Primary", { name: col.key }));
        break;
      case "chip": {
        const ch = chip("Pending");
        ch.name = col.key;
        add(f, ch);
        break;
      }
      case "actor":
        add(f, await text("Name", "Body2", "Text/Primary", { name: col.key }));
        add(f, await text("Agent", "Caption", "Text/Secondary", { name: "actorRole" }));
        break;
      case "chevron":
        add(f, icon("chevron_right", 20));
        break;
      case "orderActions":
        add(f, await btn("Text", "Small", "View", "View"));
        break;
      case "queueActions":
        if (state === "Pending") {
          f.itemSpacing = 8;
          add(f, await btn("Success", "Small", "Approve", "Approve"));
          add(f, await btn("Error Outlined", "Small", "Reject", "Reject"));
        } else if (state === "Approved") {
          add(f, icon("check_circle", 16, "Success/Main"));
          add(f, await text(`Approved by ${USERS.supervisor.name}`, "Caption", "Success/Text", { name: "Decision" }));
        } else {
          add(f, await text("Awaiting Supervisor", "Caption", "Text/Secondary", { name: "Decision" }));
        }
        break;
    }
  }
  var ROW_STATES = {
    Orders: [["Default", "Background/Paper"], ["Hover", "Action/Hover"], ["Selected", "Primary/Selected"]],
    Customers: [["Default", "Background/Paper"], ["Hover", "Action/Hover"], ["Selected", "Primary/Selected"]],
    Refunds: [["Pending", "Background/Paper"], ["Approved", "Success/Bg"], ["ReadOnly", "Background/Paper"]],
    Audit: [["Default", "Background/Paper"], ["New", "Success/Bg"]]
  };
  async function buildRows(table) {
    const comps = [];
    ROW[table] = {};
    for (const [state, bg] of ROW_STATES[table]) {
      const c = comp(`State=${state}`, { w: 1152, h: 36, cross: "CENTER", fill: bg });
      bindSize(c, "height", "Size/Table Row");
      sides(c, "Divider", { b: 1 });
      if (table === "Refunds") {
        const accent = frame("Accent", { w: 3, h: 36, fill: state === "Approved" ? "Success/Main" : "Warning/Main" });
        add(c, accent);
      }
      for (const col of COLS[table]) await cell(c, col, state);
      ROW[table][state] = c;
      comps.push(c);
    }
    const set = variantSet(`DataGrid/Row/${table}`, comps, 1);
    if (ROW[table].Hover) {
      await ROW[table].Default.setReactionsAsync([{
        trigger: { type: "ON_HOVER" },
        actions: [{ type: "NODE", destinationId: ROW[table].Hover.id, navigation: "CHANGE_TO", transition: SMART(120) }]
      }]);
    }
    return set;
  }
  async function row(table, state, values) {
    const i = ROW[table][state].createInstance();
    for (const col of COLS[table]) {
      const v = values[col.key];
      if (v === void 0) continue;
      if (col.kind === "chip") {
        find(i, col.key).swapComponent(CHIP[v]);
      } else {
        await setText(i, col.key, v);
      }
    }
    if (values.actorRole) await setText(i, "actorRole", values.actorRole);
    return i;
  }
  async function buildToolbars() {
    const comps = [];
    const specs = {
      Orders: async (c) => {
        add(c, await field("Select", "Default", "Status", "All statuses", { name: "Filter/Status" }));
        add(c, await field("Date", "Default", "Created", "Dec 1 \u2013 Dec 9, 2026", { name: "Filter/Date" }));
        add(c, await field("Search", "Default", "Search", "Order ID or customer", { placeholder: true, name: "Filter/Search" }));
      },
      Customers: async (c) => {
        add(c, await field("Search", "Default", "Search", "Name or email", { placeholder: true, name: "Filter/Search" }));
        add(c, await field("Select", "Default", "Segment", "All customers", { name: "Filter/Segment" }));
      },
      Refunds: async (c) => {
        add(c, await field("Select", "Default", "Status", "Pending Approval", { name: "Filter/Status" }));
        add(c, await field("Select", "Default", "Requesting agent", "All agents", { name: "Filter/Agent" }));
      },
      Audit: async (c) => {
        add(c, await field("Select", "Default", "Action type", "All actions", { name: "Filter/Action" }));
        add(c, await field("Select", "Default", "Actor", "All actors", { name: "Filter/Actor" }));
        add(c, await field("Date", "Default", "Date range", "Dec 1 \u2013 Dec 9, 2026", { name: "Filter/Date" }));
      }
    };
    for (const table of Object.keys(specs)) {
      const c = comp(`Table=${table}`, { gap: 12, p: [12, 16], w: 1152, cross: "MAX", fill: "Background/Paper" });
      sides(c, "Divider", { b: 1 });
      await specs[table](c);
      for (const ch of c.children) if (ch.type === "INSTANCE") ch.resize(table === "Orders" && ch.name === "Filter/Status" ? 180 : 240, ch.height);
      spacer(c);
      if (table === "Refunds") {
        const note2 = frame("Limit", { gap: 6, cross: "CENTER", p: [0, 0, 10, 0] });
        add(note2, icon("info", 16, "Info/Main"));
        add(note2, await text("Agent refund limit: $200.00", "Caption", "Text/Secondary"));
        add(c, note2);
      } else {
        const exp = await btn("Text", "Medium", "Export CSV", "Export");
        add(c, exp);
      }
      TOOLBAR[table] = c;
      comps.push(c);
    }
    return variantSet("DataGrid/Toolbar", comps, 1);
  }
  async function buildPagination() {
    const c = comp("DataGrid/Pagination", { gap: 24, p: [0, 16], w: 1152, h: 52, cross: "CENTER", align: "MAX", fill: "Background/Paper" });
    add(c, await text("Rows per page:", "Body2", "Text/Secondary"));
    const per = frame("PerPage", { gap: 2, cross: "CENTER" });
    add(per, await text("25", "Body2"));
    add(per, icon("arrow_drop_down", 20));
    add(c, per);
    add(c, await text("1\u201312 of 128", "Body2", "Text/Primary", { name: "Range" }));
    const nav = frame("Pager", { gap: 16, cross: "CENTER" });
    add(nav, icon("chevron_left", 22, "Text/Disabled"));
    add(nav, icon("chevron_right", 22, "Text/Secondary"));
    add(c, nav);
    MISC.Pagination = c;
    return c;
  }
  async function buildCustomerCard() {
    const c = comp("MUI/Card/CustomerSummary", { gap: 12, p: 16, w: 472, cross: "CENTER", radius: 8, stroke: "Divider", fill: "Background/Paper" });
    add(c, await avatar("Medium", "SC"));
    const info = frame("Info", { dir: "V", gap: 2 });
    add(c, info, { fillW: true });
    add(info, await text(FOCUS.order.customer, "Body1Strong", "Text/Primary", { name: "Name" }));
    add(info, await text(FOCUS.email, "Body2", "Text/Secondary", { name: "Email" }));
    add(info, await text(FOCUS.customerStats, "Caption", "Text/Secondary", { name: "Stats" }));
    add(c, await btn("Text", "Small", "View profile"));
    MISC.CustomerCard = c;
    return c;
  }
  async function sectionTitle(parent, title, right) {
    const h = frame(`Section/${title}`, { gap: 8, cross: "CENTER" });
    add(h, await text(title, "H3"));
    spacer(h);
    if (right) add(h, right);
    add(parent, h, { fillW: true });
  }
  async function refundItem(id, amount, reason, status, meta, highlight) {
    const f = frame(`Refund/${id}`, { gap: 12, p: [10, 12], cross: "CENTER", radius: 4, stroke: "Divider", fill: highlight != null ? highlight : "Background/Paper" });
    const info = frame("Info", { dir: "V", gap: 2 });
    add(f, info, { fillW: true });
    const top = frame("Top", { gap: 8, cross: "CENTER" });
    add(top, await text(id, "Mono", "Text/Secondary"));
    add(top, await text(amount, "MonoStrong"));
    add(info, top);
    add(info, await text(`${reason} \xB7 ${meta}`, "Caption", "Text/Secondary"));
    add(f, chip(status));
    return f;
  }
  async function note(body, meta, isNew = false) {
    const f = frame("Note", { dir: "V", gap: 4, p: [10, 12], radius: 4, fill: isNew ? "Primary/Selected" : "Background/Subtle" });
    await para(f, body, "Body2");
    add(f, await text(meta, "Caption", "Text/Secondary"));
    return f;
  }
  async function closeButton() {
    const b = frame("Close", { w: 36, h: 36, align: "CENTER", cross: "CENTER", radius: 999 });
    add(b, icon("close", 20));
    return b;
  }
  async function buildOrderDrawer(state) {
    const o = FOCUS.order;
    const c = comp(`State=${state}`, { dir: "V", w: 520, h: 900, fill: "Background/Paper", clip: true });
    bindSize(c, "width", "Size/Drawer");
    sides(c, "Divider", { l: 1 });
    await c.setEffectStyleIdAsync(E["2"].id);
    const head = frame("Header", { gap: 12, p: [16, 16, 16, 24], cross: "CENTER" });
    sides(head, "Divider", { b: 1 });
    const ht = frame("Title", { dir: "V", gap: 6 });
    add(ht, await text(`Order ${o.id}`, "H3"));
    const meta = frame("Meta", { gap: 8, cross: "CENTER" });
    add(meta, chip(o.status));
    add(meta, await text(`Created ${o.created}`, "Caption", "Text/Secondary"));
    add(ht, meta);
    add(head, ht, { fillW: true });
    add(head, await closeButton());
    add(c, head, { fillW: true });
    const body = frame("Body", { dir: "V", gap: 20, p: [20, 24] });
    add(c, body, { fillW: true });
    await sectionTitle(body, "Customer");
    const card = MISC.CustomerCard.createInstance();
    add(body, card, { fillW: true });
    await sectionTitle(body, "Line items");
    const table = frame("LineItems", { dir: "V", radius: 8, stroke: "Divider", clip: true });
    const th = frame("Head", { p: [0, 12], h: 32, cross: "CENTER", fill: "Background/Subtle" });
    sides(th, "Divider", { b: 1 });
    add(th, await text("Item", "TableHeader", "Text/Secondary"), { fillW: true });
    add(th, await text("Qty", "TableHeader", "Text/Secondary", { w: 40, align: "RIGHT" }));
    add(th, await text("Unit price", "TableHeader", "Text/Secondary", { w: 96, align: "RIGHT" }));
    add(th, await text("Subtotal", "TableHeader", "Text/Secondary", { w: 96, align: "RIGHT" }));
    add(table, th, { fillW: true });
    for (const li of FOCUS.lineItems) {
      const r = frame(`Item/${li.name}`, { p: [0, 12], h: 36, cross: "CENTER" });
      sides(r, "Divider", { b: 1 });
      add(r, await text(li.name, "Body2"), { fillW: true });
      add(r, await text(li.qty, "Mono", "Text/Primary", { w: 40, align: "RIGHT" }));
      add(r, await text(li.unit, "Mono", "Text/Primary", { w: 96, align: "RIGHT" }));
      add(r, await text(li.subtotal, "Mono", "Text/Primary", { w: 96, align: "RIGHT" }));
      add(table, r, { fillW: true });
    }
    const tot = frame("Total", { p: [0, 12], h: 40, cross: "CENTER" });
    add(tot, await text("Order total", "Body1Strong"), { fillW: true });
    add(tot, await text(o.total, "MonoStrong", "Text/Primary", { w: 120, align: "RIGHT" }));
    add(table, tot, { fillW: true });
    add(body, table, { fillW: true });
    await sectionTitle(body, "Refunds", await btn("Outlined", "Small", "Issue Refund", "IssueRefund"));
    const refunds = frame("RefundList", { dir: "V", gap: 8 });
    if (state === "Refund Approved") {
      const r = FOCUS.smallRefund;
      add(refunds, await refundItem(r.id, r.amountFmt, r.reason, "Approved", "Maya Patel \xB7 Just now", "Success/Bg"), { fillW: true });
    }
    if (state === "Refund Pending") {
      const r = FOCUS.largeRefund;
      add(refunds, await refundItem(r.id, r.amountFmt, r.reason, "Pending Approval", "Awaiting Supervisor", "Warning/Bg"), { fillW: true });
    }
    const ex = FOCUS.existingRefund;
    add(refunds, await refundItem(ex.id, ex.amount, ex.reason, ex.status, ex.meta), { fillW: true });
    add(body, refunds, { fillW: true });
    await sectionTitle(body, "Support notes");
    const addRow = frame("AddNoteRow", { gap: 8, cross: "CENTER" });
    const input = await field("Text", "Default", null, "Add a note for the team\u2026", { placeholder: true, name: "NoteInput" });
    add(addRow, input, { fillW: true });
    add(addRow, await btn("Contained", "Medium", "Add Note", "AddNote"));
    add(body, addRow, { fillW: true });
    const feed = frame("Feed", { dir: "V", gap: 8 });
    if (state === "Note Added") add(feed, await note(FOCUS.newNote.body, FOCUS.newNote.meta, true), { fillW: true });
    for (const n of FOCUS.notes) add(feed, await note(n.body, n.meta), { fillW: true });
    add(body, feed, { fillW: true });
    DRAWER[state] = c;
    return c;
  }
  async function buildRefundDialog(amount) {
    const over = amount === "Over Limit";
    const r = over ? FOCUS.largeRefund : FOCUS.smallRefund;
    const c = comp(`Amount=${amount}`, { dir: "V", w: 480, radius: 8, fill: "Background/Paper" });
    bindSize(c, "width", "Size/Dialog");
    await c.setEffectStyleIdAsync(E["3"].id);
    const head = frame("Title", { gap: 12, p: [20, 16, 8, 24] });
    const ht = frame("Text", { dir: "V", gap: 2 });
    add(ht, await text("Issue Refund", "H3"));
    add(ht, await text(`${FOCUS.order.id} \xB7 ${FOCUS.order.customer} \xB7 Paid ${FOCUS.order.total}`, "Body2", "Text/Secondary"));
    add(head, ht, { fillW: true });
    add(head, await closeButton());
    add(c, head, { fillW: true });
    const body = frame("Content", { dir: "V", gap: 16, p: [8, 24, 16, 24] });
    add(c, body, { fillW: true });
    if (over) {
      add(body, await alert(
        "Warning",
        "Supervisor approval required",
        "Agent refunds over $200.00 need Supervisor approval. This refund will be set to Pending Approval and added to the Refunds Queue."
      ), { fillW: true });
    }
    const amt = await field("Currency", over ? "Warning" : "Focused", "Refund amount", r.amount, {
      name: "Field/Amount",
      helper: over ? "Over the $200.00 Agent limit by $45.00" : "Agent limit: $200.00"
    });
    add(body, amt, { fillW: true });
    add(body, await field("Select", "Default", "Reason", r.reason, { name: "Field/Reason" }), { fillW: true });
    add(body, await field("Multiline", "Default", "Internal note", r.note, { name: "Field/Note" }), { fillW: true });
    if (!over) {
      const info = frame("Confirmation", { gap: 8 });
      add(info, icon("check_circle", 18, "Success/Main"));
      await para(info, `Within your $200.00 limit. ${r.amountFmt} will be refunded to the original payment method immediately.`, "Body2", "Text/Secondary");
      add(body, info, { fillW: true });
    }
    const actions = frame("Actions", { gap: 8, p: [8, 24, 20, 24], align: "MAX", cross: "CENTER" });
    add(actions, await btn("Text", "Medium", "Cancel", "Cancel"));
    add(actions, await btn("Contained", "Medium", over ? "Submit for Supervisor Approval" : "Approve & Issue Refund", "Primary"));
    add(c, actions, { fillW: true });
    DIALOG[amount] = c;
    return c;
  }
  async function buildCustomerDrawer() {
    const c = comp("MUI/Drawer/CustomerHistory", { dir: "V", w: 520, h: 900, fill: "Background/Paper", clip: true });
    bindSize(c, "width", "Size/Drawer");
    sides(c, "Divider", { l: 1 });
    await c.setEffectStyleIdAsync(E["2"].id);
    const head = frame("Header", { gap: 12, p: [16, 16, 16, 24], cross: "CENTER" });
    sides(head, "Divider", { b: 1 });
    add(head, await avatar("Medium", "SC"));
    const who = frame("Who", { dir: "V", gap: 2 });
    add(who, await text("Sarah Chen", "H3"));
    add(who, await text(FOCUS.email, "Body2", "Text/Secondary"));
    add(head, who, { fillW: true });
    add(head, await closeButton());
    add(c, head, { fillW: true });
    const body = frame("Body", { dir: "V", gap: 20, p: [20, 24] });
    add(c, body, { fillW: true });
    const stats = frame("Stats", { gap: 12 });
    for (const [k, v] of [["Total orders", "7"], ["Lifetime value", "$1,842.60"], ["Avg. order", "$263.23"]]) {
      const s = frame(`Stat/${k}`, { dir: "V", gap: 4, p: 12, radius: 8, stroke: "Divider" });
      add(s, await text(k, "Caption", "Text/Secondary"));
      add(s, await text(v, "MonoStrong"));
      add(stats, s, { fillW: true });
    }
    add(body, stats, { fillW: true });
    await sectionTitle(body, "Order history");
    const list = frame("History", { dir: "V", radius: 8, stroke: "Divider", clip: true });
    for (const h of CUSTOMER_HISTORY) {
      const r = frame(`History/${h.id}`, { gap: 12, p: [0, 12], h: 40, cross: "CENTER" });
      sides(r, "Divider", { b: 1 });
      add(r, await text(h.id, "Mono", "Text/Primary", { w: 92 }));
      add(r, await text(h.date, "Body2", "Text/Secondary"), { fillW: true });
      add(r, chip(h.status));
      add(r, await text(h.total, "Mono", "Text/Primary", { w: 80, align: "RIGHT" }));
      add(list, r, { fillW: true });
    }
    add(body, list, { fillW: true });
    await sectionTitle(body, "Support notes");
    for (const n of FOCUS.notes) add(body, await note(`${n.body} (ORD-10427)`, n.meta), { fillW: true });
    add(body, await btn("Outlined", "Medium", "Open in Orders", "OpenOrders"));
    MISC.CustomerDrawer = c;
    return c;
  }
  async function buildComponents(page) {
    cursorY = 0;
    const head = frame("Header", { dir: "V", gap: 8, w: 1200 });
    add(head, await text("OpsDesk \u2014 UI Components", "H1"));
    await para(head, "Master components mapped to Material UI. Auto Layout throughout, compact density (36px rows, 40px inputs). Use instances on screens; avoid detaching.", "Body1", "Text/Secondary");
    page.appendChild(head);
    cursorY = head.height + 80;
    await put(await buildIcons(), "Icons", "Material Icons at 24px, used at 16\u201324px. Colour is set per instance.");
    await put(await buildButtons(), "MUI/Button", "Contained, Outlined and Text, plus Success (Approve) and Error Outlined (Reject). Medium 36px, Small 30px, 4px radius.");
    await put(await chipSet("MUI/Chip/OrderStatus", ORDER_CHIPS), "MUI/Chip/OrderStatus", "Pending \xB7 Processing \xB7 Shipped \xB7 Delivered \xB7 Cancelled.");
    await put(await chipSet("MUI/Chip/RefundStatus", REFUND_CHIPS), "MUI/Chip/RefundStatus", "Approved \xB7 Pending Approval \xB7 Rejected.");
    await put(await buildTextFields(), "MUI/TextField/Small", 'Outlined, size="small" (40px, 14px text). Text, Currency ($ prefix, tabular), Select, Date, Search, Multiline \xD7 Default / Focused / Warning.');
    await put(await buildAlerts(), "MUI/Alert", "Standard severity alerts. Warning is used for the $200.00 Agent refund limit.");
    await put(await buildSnackbars(), "MUI/Snackbar", "Toast confirmations after refund actions.");
    await put(await buildAvatars(), "MUI/Avatar", "Initials avatars.");
    await put(await buildNavItems(), "App/NavItem", "Sidebar link, Default and Active.");
    await put(await buildSidebars(), "App/Sidebar", "Fixed 240px left navigation: Orders, Refunds Queue, Customers, Audit Log.");
    await put(await buildAppBars(), "App/AppBar", "56px top bar with global search, role switcher (Agent / Supervisor) and the signed-in user.");
    await put(await buildHeaderCells(), "DataGrid/HeaderCell", "40px header cell with sort icon (None / Desc), left or right aligned.");
    for (const t of ["Orders", "Customers", "Refunds", "Audit"]) await put(await buildHeader(t), `DataGrid/Header/${t}`, `Header row for the ${t} grid.`);
    await put(await buildRows("Orders"), "DataGrid/Row/Orders", "OrdersDataGrid row, 36px. Default changes to Hover on mouse-over in the prototype.");
    await put(await buildRows("Customers"), "DataGrid/Row/Customers", "36px customer row; clicking opens the customer history drawer.");
    await put(await buildRows("Refunds"), "DataGrid/Row/Refunds", "Supervisor queue row. Pending rows carry a warning accent; Approved and ReadOnly (Agent view) variants.");
    await put(await buildRows("Audit"), "DataGrid/Row/Audit", "Read-only audit row; New highlights the latest recorded action.");
    await put(await buildToolbars(), "DataGrid/Toolbar", "Filter toolbar per grid: status dropdown, date range picker, search.");
    await put(await buildPagination(), "DataGrid/Pagination", "Pagination footer.");
    await put(await buildCustomerCard(), "MUI/Card/CustomerSummary", "Customer summary card used inside the order drawer.");
    const drawers = [];
    for (const s of ["Default", "Note Added", "Refund Approved", "Refund Pending"]) drawers.push(await buildOrderDrawer(s));
    await put(variantSet("MUI/Drawer/OrderDetail", drawers, 4, 40), "MUI/Drawer/OrderDetail", "520px right-side drawer: header, customer, line items, refunds and support notes. One variant per prototype state.");
    const dialogs = [];
    for (const a of ["Within Limit", "Over Limit"]) dialogs.push(await buildRefundDialog(a));
    await put(variantSet("MUI/Dialog/IssueRefund", dialogs, 2, 40), "MUI/Dialog/IssueRefund", "480px dialog. Within Limit (\u2264 $200.00) issues immediately; Over Limit shows the Warning Alert and submits for Supervisor approval.");
    await put(await buildCustomerDrawer(), "MUI/Drawer/CustomerHistory", "Customer history and support notes, opened from the Customers grid.");
  }

  // src/screens.ts
  async function shell(name, role, active, title, subtitle, actions) {
    const screen = canvas(name, 1440, 900, "Background/Default");
    const sb = SIDEBAR[active].createInstance();
    sb.name = "Sidebar";
    screen.appendChild(sb);
    const bar = APPBAR[role].createInstance();
    bar.name = "AppBar";
    screen.appendChild(bar);
    bar.x = 240;
    const content = frame("Content", { dir: "V", gap: 16, p: 24, w: 1200, h: 844 });
    screen.appendChild(content);
    content.x = 240;
    content.y = 56;
    const head = frame("PageHeader", { gap: 16, cross: "CENTER" });
    const t = frame("Titles", { dir: "V", gap: 2 });
    add(t, await text(title, "H1"));
    add(t, await text(subtitle, "Body2", "Text/Secondary"));
    add(head, t, { fillW: true });
    if (actions) add(head, actions);
    add(content, head, { fillW: true });
    return { screen, content };
  }
  function gridCard(content, table) {
    const card = frame(`DataGrid/${table}`, { dir: "V", radius: 8, stroke: "Divider", fill: "Background/Paper", clip: true });
    add(content, card, { fillW: true });
    const tb = TOOLBAR[table].createInstance();
    tb.name = "Toolbar";
    add(card, tb, { fillW: true });
    const hd = HEADER[table].createInstance();
    hd.name = "Header";
    add(card, hd, { fillW: true });
    return card;
  }
  async function pagination(card, range) {
    const p = MISC.Pagination.createInstance();
    p.name = "Pagination";
    await setText(p, "Range", range);
    add(card, p, { fillW: true });
  }
  function scrim(screen, name, visible = true) {
    const r = figma.createRectangle();
    r.name = name;
    r.resize(1440, 900);
    fill(r, "Overlay/Scrim");
    r.visible = visible;
    screen.appendChild(r);
    return r;
  }
  async function addToast(screen, sev, msg) {
    const t = await toast(sev, msg);
    screen.appendChild(t);
    t.x = 264;
    t.y = 900 - 24 - t.height;
  }
  async function ordersScreen(name, o = {}) {
    var _a, _b;
    const role = (_a = o.role) != null ? _a : "Agent";
    const list = o.filtered ? ORDERS.filter((x) => x.status === "Pending") : ORDERS;
    const { screen, content } = await shell(
      name,
      role,
      "Orders",
      "Orders",
      o.filtered ? `Showing ${list.length} pending orders` : `${ORDERS_TOTAL_COUNT} orders \xB7 last 30 days`
    );
    const card = gridCard(content, "Orders");
    if (o.filtered) {
      const tb = card.findOne((n) => n.name === "Toolbar");
      const status = tb.findOne((n) => n.name === "Filter/Status");
      await setText(status, "Value", "Pending");
    }
    for (const ord of list) {
      const r = await row("Orders", "Default", { id: ord.id, customer: ord.customer, status: ord.status, created: ord.created, total: ord.total });
      r.name = `Row/${ord.id}`;
      add(card, r, { fillW: true });
    }
    await pagination(card, o.filtered ? `1\u2013${list.length} of ${list.length}` : `1\u2013${list.length} of ${ORDERS_TOTAL_COUNT}`);
    if (o.drawer || o.drawerOffscreen) {
      scrim(screen, "Scrim", !o.drawerOffscreen);
      const d = DRAWER[(_b = o.drawer) != null ? _b : "Default"].createInstance();
      d.name = "OrderDrawer";
      screen.appendChild(d);
      d.x = o.drawerOffscreen ? 1440 : 920;
      d.y = 0;
    }
    if (o.dialog) {
      scrim(screen, "DialogScrim");
      const dlg = DIALOG[o.dialog].createInstance();
      dlg.name = "RefundDialog";
      screen.appendChild(dlg);
      dlg.x = Math.round((1440 - dlg.width) / 2);
      dlg.y = Math.round((900 - dlg.height) / 2);
    }
    if (o.toast) await addToast(screen, o.toast.sev, o.toast.msg);
    return screen;
  }
  async function queueScreen(name, o = {}) {
    var _a;
    const role = (_a = o.role) != null ? _a : "Supervisor";
    const pending = o.approved ? QUEUE.length - 1 : QUEUE.length;
    const { screen, content } = await shell(
      name,
      role,
      "Refunds Queue",
      "Refunds Queue",
      `${pending} refunds awaiting approval \xB7 Agent limit ${AGENT_LIMIT}`
    );
    if (role === "Agent") {
      add(content, await alert("Info", "View only", "Only Supervisors can approve or reject refunds over the $200.00 Agent limit. Switch role in the top bar to review."), { fillW: true });
    }
    const card = gridCard(content, "Refunds");
    for (const [i, q] of QUEUE.entries()) {
      const state = role === "Agent" ? "ReadOnly" : o.approved && i === 0 ? "Approved" : "Pending";
      const r = await row("Refunds", state, {
        id: q.id,
        order: q.order,
        agent: q.agent,
        amount: q.amount,
        reason: q.reason,
        status: state === "Approved" ? "Approved" : "Pending Approval"
      });
      r.name = `Row/${q.id}`;
      add(card, r, { fillW: true });
    }
    await pagination(card, `1\u2013${QUEUE.length} of ${QUEUE.length}`);
    const tip = frame("Note", { gap: 8, cross: "CENTER" });
    await para(tip, "Refunds over $200.00 requested by Agents are created with status PENDING_APPROVAL and appear here until a Supervisor approves or rejects them. Every decision is written to the Audit Log.", "Caption", "Text/Secondary");
    add(content, tip, { fillW: true });
    if (o.toast) await addToast(screen, o.toast.sev, o.toast.msg);
    return screen;
  }
  async function customersScreen(name, o = {}) {
    var _a;
    const { screen, content } = await shell(
      name,
      (_a = o.role) != null ? _a : "Agent",
      "Customers",
      "Customers",
      "342 customers \xB7 sorted by last order",
      await btn("Contained", "Medium", "Add customer")
    );
    const card = gridCard(content, "Customers");
    for (const [i, c] of CUSTOMERS.entries()) {
      const r = await row("Customers", o.selected && i === 0 ? "Selected" : "Default", { name: c.name, email: c.email, orders: c.orders, ltv: c.ltv, last: c.last });
      r.name = `Row/${c.name}`;
      add(card, r, { fillW: true });
    }
    await pagination(card, `1\u2013${CUSTOMERS.length} of 342`);
    if (o.selected) {
      scrim(screen, "Scrim");
      const d = MISC.CustomerDrawer.createInstance();
      d.name = "CustomerDrawer";
      screen.appendChild(d);
      d.x = 920;
    }
    return screen;
  }
  async function auditScreen(name, o = {}) {
    var _a;
    const { screen, content } = await shell(name, (_a = o.role) != null ? _a : "Agent", "Audit Log", "Audit Log", "Read-only, newest first. Entries cannot be edited or deleted.");
    const card = gridCard(content, "Audit");
    const entries = o.withApproval ? [AUDIT_APPROVAL, ...AUDIT] : AUDIT;
    for (const [i, a] of entries.entries()) {
      const r = await row("Audit", o.withApproval && i === 0 ? "New" : "Default", {
        ts: a.ts,
        actor: a.actor,
        actorRole: a.role,
        action: a.action,
        target: a.target,
        details: a.details
      });
      r.name = `Row/${a.ts}`;
      add(card, r, { fillW: true });
    }
    await pagination(card, `1\u2013${entries.length} of 1,284`);
    return screen;
  }
  async function buildCoreScreens(page) {
    const frames = [
      await ordersScreen("01 Orders Dashboard \u2014 Default"),
      await ordersScreen("01b Orders Dashboard \u2014 Filtered (Pending)", { filtered: true }),
      await ordersScreen("02 Order Detail Drawer", { drawer: "Default" }),
      await ordersScreen("03 Issue Refund \u2014 Agent \u2264 $200.00", { drawer: "Default", dialog: "Within Limit" }),
      await ordersScreen("04 Issue Refund \u2014 Agent > $200.00", { drawer: "Default", dialog: "Over Limit" }),
      await queueScreen("05 Supervisor Refunds Queue"),
      await customersScreen("06 Customers Directory"),
      await customersScreen("06b Customers \u2014 Customer Selected", { selected: true }),
      await auditScreen("07 Audit Log")
    ];
    const head = frame("Header", { dir: "V", gap: 8, w: 1440 });
    add(head, await text("OpsDesk \u2014 Core Screens", "H1"));
    await para(head, `Desktop 1440 \xD7 900. Placeholder data: Agent ${"Maya Patel"}, Supervisor Daniel Brooks; ${FOCUS.order.id} (${FOCUS.order.customer}) is the order used in every flow.`, "Body1", "Text/Secondary");
    page.appendChild(head);
    frames.forEach((f, i) => {
      page.appendChild(f);
      f.x = i % 3 * (1440 + 160);
      f.y = head.height + 120 + Math.floor(i / 3) * (900 + 200);
    });
  }

  // src/prototype.ts
  function findIn(root, name) {
    const n = root.findOne((x) => x.name === name);
    if (!n) throw new Error(`Hotspot target "${name}" not found in ${root.name}`);
    return n;
  }
  async function link(screen, target, dest, t = DISSOLVE()) {
    const sb = screen.absoluteBoundingBox;
    const nb = target.absoluteBoundingBox;
    if (!sb || !nb) throw new Error(`No bounds for ${target.name}`);
    const h = figma.createFrame();
    h.name = `Hotspot \u2192 ${dest.name}`;
    h.fills = [];
    h.resize(Math.max(1, nb.width), Math.max(1, nb.height));
    screen.appendChild(h);
    h.x = nb.x - sb.x;
    h.y = nb.y - sb.y;
    await h.setReactionsAsync([{ trigger: { type: "ON_CLICK" }, actions: [{ type: "NODE", destinationId: dest.id, navigation: "NAVIGATE", transition: t, resetScrollPosition: true }] }]);
  }
  async function linkName(screen, name, dest, t = DISSOLVE(), scope) {
    await link(screen, findIn(scope != null ? scope : screen, name), dest, t);
  }
  async function onClick(node, dest, t) {
    await node.setReactionsAsync([{ trigger: { type: "ON_CLICK" }, actions: [{ type: "NODE", destinationId: dest.id, navigation: "NAVIGATE", transition: t, resetScrollPosition: true }] }]);
  }
  var NAVS = ["Orders", "Refunds Queue", "Customers", "Audit Log"];
  async function wireShell(screen, nav, roleSwitch) {
    const sidebar = findIn(screen, "Sidebar");
    for (const n of NAVS) {
      const dest = nav[n];
      if (dest && dest !== screen) await linkName(screen, `Nav/${n}`, dest, DISSOLVE(150), sidebar);
    }
    if (roleSwitch) await linkName(screen, `Role/${roleSwitch.to}`, roleSwitch.dest, DISSOLVE(200), findIn(screen, "AppBar"));
  }
  async function buildPrototype(page) {
    const L = FOCUS.largeRefund, Sm = FOCUS.smallRefund;
    const A1 = await ordersScreen("A1 Orders \u2014 Agent", { drawerOffscreen: true });
    const A1F = await ordersScreen("A1f Orders \u2014 Agent \xB7 Filtered", { filtered: true });
    const A2 = await ordersScreen("A2 Order Detail \u2014 Drawer Open", { drawer: "Default" });
    const A3 = await ordersScreen("A3 Order Detail \u2014 Note Added", { drawer: "Note Added" });
    const B1 = await ordersScreen("B1 Order Detail \u2014 Drawer Open", { drawer: "Default" });
    const B2 = await ordersScreen("B2 Issue Refund \u2014 \u2264 $200.00", { drawer: "Default", dialog: "Within Limit" });
    const B3 = await ordersScreen("B3 Order Detail \u2014 Refund Approved", {
      drawer: "Refund Approved",
      toast: { sev: "Success", msg: `Refund ${Sm.id} for ${Sm.amountFmt} issued to ${FOCUS.order.customer}.` }
    });
    const C1 = await ordersScreen("C1 Order Detail \u2014 Drawer Open", { drawer: "Default" });
    const C2 = await ordersScreen("C2 Issue Refund \u2014 > $200.00", { drawer: "Default", dialog: "Over Limit" });
    const C3 = await ordersScreen("C3 Order Detail \u2014 Pending Approval", {
      drawer: "Refund Pending",
      toast: { sev: "Info", msg: `Refund ${L.id} for ${L.amountFmt} sent for Supervisor approval.` }
    });
    const D1 = await ordersScreen("D1 Orders \u2014 Agent", { drawerOffscreen: true });
    const D2 = await ordersScreen("D2 Orders \u2014 Supervisor", { role: "Supervisor" });
    const D3 = await queueScreen("D3 Refunds Queue \u2014 Supervisor");
    const D4 = await queueScreen("D4 Refunds Queue \u2014 Refund Approved", { approved: true, toast: { sev: "Success", msg: `Refund ${L.id} approved. The customer will be notified.` } });
    const D5 = await auditScreen("D5 Audit Log \u2014 Approval Recorded", { role: "Supervisor", withApproval: true });
    const X1 = await customersScreen("X1 Customers \u2014 Agent");
    const X2 = await customersScreen("X2 Customers \u2014 Customer Selected", { selected: true });
    const X3 = await queueScreen("X3 Refunds Queue \u2014 Agent (view only)", { role: "Agent" });
    const X4 = await auditScreen("X4 Audit Log \u2014 Agent");
    const X5 = await customersScreen("X5 Customers \u2014 Supervisor", { role: "Supervisor" });
    const X6 = await auditScreen("X6 Audit Log \u2014 Supervisor");
    const rows = [
      ["Flow A \u2014 Inspect Order & Add Support Note", "Click the ORD-10427 row \u2192 drawer slides in from the right (250ms ease-out) \u2192 Add Note \u2192 new note appears. Status filter toggles the filtered state.", [A1, A2, A3, A1F]],
      ["Flow B \u2014 Agent Standard Refund (\u2264 $200.00)", "Issue Refund \u2192 dialog with $79.90 \u2192 Approve & Issue Refund \u2192 drawer shows APPROVED refund + success toast.", [B1, B2, B3]],
      ["Flow C \u2014 Agent High-Value Refund (> $200.00)", "Issue Refund \u2192 click the amount field to switch to $245.00 \u2192 Warning Alert, button becomes Submit for Supervisor Approval \u2192 PENDING_APPROVAL chip + toast.", [C1, B2, C2, C3]],
      ["Flow D \u2014 Supervisor Approval & Audit Trail", "Switch role to Supervisor in the App Bar \u2192 Refunds Queue \u2192 Approve RF-3018 \u2192 status APPROVED \u2192 Audit Log shows the recorded approval.", [D1, D2, D3, D4, D5]],
      ["Supporting screens", "Reached from the sidebar in any flow, so there are no dead ends.", [X1, X2, X3, X4, X5, X6]]
    ];
    let y = 0;
    const head = frame("Header", { dir: "V", gap: 8, w: 1440 });
    add(head, await text("OpsDesk \u2014 Interactive Prototype", "H1"));
    await para(head, 'Present any flow from the Flows panel at 1440 \xD7 900. Hotspots are transparent layers named "Hotspot \u2192 \u2026". B2 is shared by Flows B and C.', "Body1", "Text/Secondary");
    page.appendChild(head);
    y = head.height + 120;
    const placed = /* @__PURE__ */ new Set();
    for (const [title, desc, frames] of rows) {
      const label = frame(`Label/${title}`, { dir: "V", gap: 4, w: 1440 });
      add(label, await text(title, "H2"));
      await para(label, desc, "Body1", "Text/Secondary");
      page.appendChild(label);
      label.y = y;
      y += label.height + 32;
      let x = 0;
      for (const f of frames) {
        if (placed.has(f)) {
          x += 1440 + 120;
          continue;
        }
        page.appendChild(f);
        f.x = x;
        f.y = y;
        placed.add(f);
        x += 1440 + 120;
      }
      y += 900 + 200;
    }
    const agentNav = { Orders: A1, "Refunds Queue": X3, Customers: X1, "Audit Log": X4 };
    const supNav = { Orders: D2, "Refunds Queue": D3, Customers: X5, "Audit Log": X6 };
    const slideIn = SMART(250, "EASE_OUT");
    const slideOut = SMART(200, "EASE_IN");
    for (const s of [A1, A1F, D1, X1, X3, X4]) await wireShell(s, agentNav, { to: "Supervisor", dest: D2 });
    for (const s of [D2, D3, X5, X6]) await wireShell(s, supNav, { to: "Agent", dest: A1 });
    await wireShell(D4, __spreadProps(__spreadValues({}, supNav), { "Refunds Queue": void 0, "Audit Log": D5 }), { to: "Agent", dest: A1 });
    await wireShell(D5, __spreadProps(__spreadValues({}, supNav), { "Refunds Queue": D4, "Audit Log": void 0 }), { to: "Agent", dest: A1 });
    for (const s of [A1, D1]) {
      const r = findIn(s, `Row/${FOCUS.order.id}`);
      await link(s, r, A2, slideIn);
      await linkName(s, "Filter/Status", A1F, DISSOLVE(150));
    }
    await linkName(A1F, "Filter/Status", A1, DISSOLVE(150));
    const drawerOf = (s) => findIn(s, "OrderDrawer");
    const wireDrawer = async (s, closeTo, issueTo, noteTo) => {
      const d = drawerOf(s);
      await linkName(s, "Close", closeTo, slideOut, d);
      await onClick(findIn(s, "Scrim"), closeTo, slideOut);
      if (issueTo) await linkName(s, "IssueRefund", issueTo, DISSOLVE(200), d);
      if (noteTo) await linkName(s, "AddNote", noteTo, DISSOLVE(200), d);
    };
    await wireDrawer(A2, A1, B2, A3);
    await wireDrawer(A3, A1, B2);
    await wireDrawer(B1, A1, B2, A3);
    await wireDrawer(C1, A1, B2, A3);
    await wireDrawer(B3, A1);
    await wireDrawer(C3, D1);
    const wireDialog = async (s, cancelTo, primaryTo, amountTo) => {
      const dlg = findIn(s, "RefundDialog");
      await linkName(s, "Cancel", cancelTo, DISSOLVE(150), dlg);
      await linkName(s, "Close", cancelTo, DISSOLVE(150), dlg);
      await onClick(findIn(s, "DialogScrim"), cancelTo, DISSOLVE(150));
      await linkName(s, "Primary", primaryTo, DISSOLVE(250), dlg);
      await linkName(s, "Field/Amount", amountTo, SMART(200), dlg);
    };
    await wireDialog(B2, B1, B3, C2);
    await wireDialog(C2, C1, C3, B2);
    await linkName(D3, "Approve", D4, SMART(250), findIn(D3, "Row/RF-3018"));
    await link(X1, findIn(X1, "Row/Sarah Chen"), X2, slideIn);
    await linkName(X2, "Close", X1, slideOut, findIn(X2, "CustomerDrawer"));
    await onClick(findIn(X2, "Scrim"), X1, slideOut);
    await linkName(X2, "OpenOrders", A1, DISSOLVE(200), findIn(X2, "CustomerDrawer"));
    page.flowStartingPoints = [
      { nodeId: A1.id, name: "Flow A \u2014 Inspect Order & Add Support Note" },
      { nodeId: B1.id, name: "Flow B \u2014 Agent Standard Refund (\u2264 $200.00)" },
      { nodeId: C1.id, name: "Flow C \u2014 Agent High-Value Refund (> $200.00)" },
      { nodeId: D1.id, name: "Flow D \u2014 Supervisor Approval & Audit Trail" }
    ];
  }

  // src/signin.ts
  var PROTO = "04 Interactive Prototype";
  var CORE = "03 Core Screens";
  var NEW_ROW = "Flow 0 \u2014 Sign In & Sign Out";
  var DEMO_PASSWORD = "opsdesk-demo";
  var ACCOUNTS = [
    { key: "Agent", name: "Maya Patel", initials: "MP", email: "maya.patel@opsdesk.dev", blurb: "Agent \xB7 issues refunds up to $200.00" },
    { key: "Supervisor", name: "Daniel Brooks", initials: "DB", email: "daniel.brooks@opsdesk.dev", blurb: "Supervisor \xB7 approves the refund queue" }
  ];
  var PATHS = {
    visibility: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5M12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5m0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3",
    logout: "m17 7-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4z",
    swap: "M6.99 11 3 15l3.99 4v-3H14v-2H6.99zM21 9l-3.99-4v3H10v2h7.01v3z",
    check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    shield: "M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11z"
  };
  async function hydrate() {
    for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
    const styles = await figma.getLocalTextStylesAsync();
    for (const t of TYPE) {
      const s = styles.find((x) => x.name === t.name);
      if (!s) throw new Error(`Text style ${t.name} not found. Run "Build full prototype" first.`);
      S[t.key] = s;
    }
    for (const e of await figma.getLocalEffectStylesAsync()) {
      if (e.name.startsWith("Elevation/")) E[e.name.split(" ")[0].replace("Elevation/", "")] = e;
    }
    for (const n of figma.root.findAllWithCriteria({ types: ["COMPONENT"] })) if (n.name.startsWith("Icon/")) C[n.name] = n;
    if (!V["Primary/Main"]) throw new Error('OpsDesk variables not found. Run "Build full prototype" first.');
  }
  function variant(setName, variantName) {
    const set = figma.root.findOne((n) => n.type === "COMPONENT_SET" && n.name === setName);
    const c = set == null ? void 0 : set.children.find((n) => n.name === variantName);
    if (!c) throw new Error(`Component ${setName} / ${variantName} not found`);
    return c;
  }
  async function instText(c, name, values) {
    const i = c.createInstance();
    i.name = name;
    for (const [layer, value] of Object.entries(values)) {
      const t = i.findOne((n) => n.name === layer && n.type === "TEXT");
      if (t) t.characters = value;
    }
    return i;
  }
  function glyph(name, size, color) {
    const svg = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="${PATHS[name]}" fill="#000"/></svg>`);
    svg.name = `Icon/${name}`;
    svg.fills = [];
    for (const v of svg.findAll((x) => x.type === "VECTOR")) fill(v, color);
    if (size !== 24) svg.rescale(size / 24);
    return svg;
  }
  function libIcon(name, size, color) {
    const i = C[`Icon/${name}`].createInstance();
    i.name = `Icon/${name}`;
    if (size !== 24) i.rescale(size / 24);
    for (const v of i.findAll((x) => x.type === "VECTOR" || x.type === "BOOLEAN_OPERATION")) fill(v, color);
    return i;
  }
  function logo(size, tile, mark) {
    const f = frame("Logo", { w: size, h: size, align: "CENTER", cross: "CENTER", fill: tile });
    f.cornerRadius = size / 4;
    const svg = figma.createNodeFromSvg(
      `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>`
    );
    svg.name = "Mark";
    svg.fills = [];
    for (const v of svg.findAll((x) => x.type === "VECTOR")) {
      const vec = v;
      vec.strokes = [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", V[mark])];
    }
    svg.rescale(size * 0.56 / 24);
    add(f, svg);
    return f;
  }
  async function inputBox(label, value, o) {
    const f = frame(o.name, { dir: "V", gap: 6 });
    add(f, await text(label, "Body1Strong", o.error ? "Error/Main" : "Text/Primary", { name: "Label" }));
    const box = frame("Box", { gap: 8, p: [0, 14], h: 44, cross: "CENTER", radius: 8, fill: "Background/Paper" });
    if (o.error) stroke(box, "Error/Main", 2);
    else if (o.focused) stroke(box, "Primary/Main", 2);
    else stroke(box, "Border/Input");
    const v = await text(value, "Body1", "Text/Primary", { name: "Value" });
    if (o.secret) v.letterSpacing = { unit: "PIXELS", value: 2 };
    add(box, v, { fillW: true });
    if (o.trailing) add(box, o.trailing);
    add(f, box, { fillW: true });
    if (o.error) {
      const h = frame("Helper", { gap: 6, cross: "CENTER" });
      add(h, libIcon("error", 16, "Error/Main"));
      add(h, await text(o.error, "Caption", "Error/Main", { name: "HelperText" }));
      add(f, h);
    }
    return f;
  }
  async function accountCard(a) {
    const card = frame(`Account/${a.key}`, { gap: 14, p: [14, 16], cross: "CENTER", radius: 12, stroke: "Divider", fill: "Background/Paper" });
    add(card, await instText(variant("MUI/Avatar", "Size=Medium"), "Avatar", { Initials: a.initials }));
    const who = frame("Who", { dir: "V", gap: 2 });
    add(who, await text(a.name, "Body1Strong"));
    add(who, await text(a.blurb, "Caption", "Text/Secondary"));
    add(card, who, { fillW: true });
    add(card, libIcon("chevron_right", 20, "Text/Secondary"));
    return card;
  }
  async function signInScreen(name, error) {
    const screen = canvas(name, 1440, 900, "Background/Paper");
    const brand = frame("BrandPanel", { dir: "V", gap: 24, p: 64, w: 600, h: 900, fill: "Primary/Main" });
    screen.appendChild(brand);
    const head = frame("Brand", { gap: 12, cross: "CENTER" });
    add(head, logo(40, "Background/Paper", "Primary/Main"));
    const names = frame("Names", { dir: "V" });
    add(names, await text("OpsDesk", "H3", "Text/Inverse"));
    add(names, await text("Order & Refund Ops", "Caption", "Text/Inverse"));
    add(head, names);
    add(brand, head);
    spacer(brand);
    const pitch = frame("Pitch", { dir: "V", gap: 16 });
    const h = await text("Orders, refunds and approvals in one place.", "H1", "Text/Inverse", { name: "Headline" });
    h.fontSize = 36;
    h.lineHeight = { unit: "PIXELS", value: 44 };
    add(pitch, h, { fillW: true });
    h.textAutoResize = "HEIGHT";
    await para(pitch, "Agents resolve customer issues fast, Supervisors approve anything over $200.00, and every action lands in the audit log.", "Body1", "Text/Inverse", "Lede");
    add(brand, pitch, { fillW: true });
    const points = frame("Points", { dir: "V", gap: 12 });
    for (const p of ["Search and filter every order", "Refund limit enforced in the UI and on the server", "Read-only audit trail of who did what"]) {
      const r = frame("Point", { gap: 10, cross: "CENTER" });
      add(r, glyph("check", 20, "Text/Inverse"));
      add(r, await text(p, "Body1", "Text/Inverse"));
      add(points, r);
    }
    add(brand, points);
    spacer(brand);
    add(brand, await text("Demo environment \xB7 sample data only", "Caption", "Text/Inverse", { name: "Footnote" }));
    const panel = frame("FormPanel", { dir: "V", align: "CENTER", cross: "CENTER", w: 840, h: 900 });
    screen.appendChild(panel);
    panel.x = 600;
    const form = frame("SignInForm", { dir: "V", gap: 24, w: 400 });
    add(panel, form);
    const titles = frame("Titles", { dir: "V", gap: 6 });
    const title = await text("Sign in", "H1");
    title.fontSize = 28;
    title.lineHeight = { unit: "PIXELS", value: 36 };
    add(titles, title);
    await para(titles, "Choose a demo account to explore OpsDesk. No password needed.", "Body1", "Text/Secondary", "Subtitle");
    add(form, titles, { fillW: true });
    const accounts = frame("Accounts", { dir: "V", gap: 12 });
    for (const a of ACCOUNTS) add(accounts, await accountCard(a), { fillW: true });
    add(form, accounts, { fillW: true });
    const or = frame("Divider", { gap: 12, cross: "CENTER" });
    const line = () => {
      const r = figma.createRectangle();
      r.name = "Line";
      r.resize(10, 1);
      fill(r, "Divider");
      return r;
    };
    add(or, line(), { fillW: true });
    add(or, await text("or sign in with email", "Caption", "Text/Secondary"));
    add(or, line(), { fillW: true });
    add(form, or, { fillW: true });
    const fields = frame("EmailForm", { dir: "V", gap: 16 });
    if (error) {
      const al = await instText(variant("MUI/Alert", "Severity=Error"), "Alert/Error", {
        Title: "Email or password is incorrect",
        Message: `Check the spelling, or use a demo account above. The demo password is ${DEMO_PASSWORD}.`
      });
      add(fields, al, { fillW: true });
    }
    add(fields, await inputBox("Email", ACCOUNTS[0].email, { name: "Field/Email" }), { fillW: true });
    add(fields, await inputBox("Password", "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", {
      name: "Field/Password",
      secret: true,
      focused: !error,
      error: error ? "That password doesn\u2019t match this account." : void 0,
      trailing: glyph("visibility", 20, "Text/Secondary")
    }), { fillW: true });
    const submit = await instText(variant("MUI/Button", "Type=Contained, Size=Medium"), "SignIn", { Label: "Sign in" });
    add(fields, submit, { fillW: true });
    submit.resize(submit.width, 44);
    submit.cornerRadius = 8;
    add(form, fields, { fillW: true });
    const hint = frame("DemoHint", { gap: 10, p: [12, 14], radius: 8, fill: "Background/Default", cross: "CENTER" });
    add(hint, libIcon("info", 18, "Info/Main"));
    await para(hint, `Demo accounts: ${ACCOUNTS[0].email} or ${ACCOUNTS[1].email} \xB7 password ${DEMO_PASSWORD}`, "Caption", "Text/Secondary", "HintText");
    add(form, hint, { fillW: true });
    return screen;
  }
  async function userMenuScreen(a1) {
    const s = a1.clone();
    s.name = "U1 Orders \u2014 User Menu Open";
    for (const h of s.findAll((n) => n.name.startsWith("Hotspot \u2192"))) h.remove();
    const catcher = figma.createFrame();
    catcher.name = "ClickAway";
    catcher.fills = [];
    catcher.resize(1440, 900);
    s.appendChild(catcher);
    const menu = frame("UserMenu", { dir: "V", w: 300, radius: 12, stroke: "Divider", fill: "Background/Paper" });
    if (E["3"]) await menu.setEffectStyleIdAsync(E["3"].id);
    const head = frame("Header", { gap: 12, p: 16, cross: "CENTER" });
    add(head, await instText(variant("MUI/Avatar", "Size=Medium"), "Avatar", { Initials: "MP" }));
    const who = frame("Who", { dir: "V", gap: 2 });
    add(who, await text("Maya Patel", "Body1Strong"));
    add(who, await text(ACCOUNTS[0].email, "Caption", "Text/Secondary"));
    add(head, who, { fillW: true });
    add(menu, head, { fillW: true });
    const perm = frame("Permissions", { gap: 8, p: [10, 16], cross: "CENTER", fill: "Background/Default" });
    add(perm, glyph("shield", 16, "Text/Secondary"));
    add(perm, await text("Agent \xB7 refunds up to $200.00", "Caption", "Text/Secondary"));
    add(menu, perm, { fillW: true });
    const items = frame("Items", { dir: "V", p: [6, 0] });
    for (const [nm, ic, label] of [["Menu/Switch", "swap", "Switch to Daniel Brooks (Supervisor)"], ["Menu/SignOut", "logout", "Sign out"]]) {
      const it = frame(nm, { gap: 12, p: [0, 16], h: 40, cross: "CENTER" });
      add(it, glyph(ic, 20, "Text/Secondary"));
      add(it, await text(label, "Body1"));
      add(items, it, { fillW: true });
    }
    add(menu, items, { fillW: true });
    s.appendChild(menu);
    menu.x = 1440 - 24 - 300;
    menu.y = 60;
    return s;
  }
  async function hotspot(screen, target, dest, t = DISSOLVE()) {
    const sb = screen.absoluteBoundingBox, nb = target.absoluteBoundingBox;
    const h = figma.createFrame();
    h.name = `Hotspot \u2192 ${dest.name}`;
    h.fills = [];
    h.resize(Math.max(1, nb.width), Math.max(1, nb.height));
    screen.appendChild(h);
    h.x = nb.x - sb.x;
    h.y = nb.y - sb.y;
    await h.setReactionsAsync([{ trigger: { type: "ON_CLICK" }, actions: [{ type: "NODE", destinationId: dest.id, navigation: "NAVIGATE", transition: t, resetScrollPosition: true }] }]);
  }
  var byName = (root, name) => {
    const n = root.findOne((x) => x.name === name);
    if (!n) throw new Error(`"${name}" not found in ${root.name}`);
    return n;
  };
  async function addSignInScreens() {
    await figma.loadAllPagesAsync();
    await hydrate();
    const proto = figma.root.children.find((p) => p.name === PROTO);
    const core = figma.root.children.find((p) => p.name === CORE);
    if (!proto || !core) throw new Error(`Pages "${CORE}" and "${PROTO}" not found. Run "Build full prototype" first.`);
    const A1 = proto.findChild((n) => n.name === "A1 Orders \u2014 Agent");
    const D2 = proto.findChild((n) => n.name === "D2 Orders \u2014 Supervisor");
    if (!A1 || !D2) throw new Error("Screens A1 and D2 not found on the prototype page.");
    const mine = (n) => /^(S[12] Sign In|U1 Orders — User Menu Open|Label\/Flow 0|Label\/Sign-in screens)/.test(n.name);
    for (const p of [proto, core]) for (const n of [...p.children]) if (mine(n)) n.remove();
    const appBar = byName(A1, "AppBar");
    for (const n of A1.children.filter((n2) => n2.name === "Hotspot \u2192 U1 Orders \u2014 User Menu Open")) n.remove();
    await figma.setCurrentPageAsync(proto);
    const S1 = await signInScreen("S1 Sign In", false);
    const S2 = await signInScreen("S2 Sign In \u2014 Error", true);
    const U1 = await userMenuScreen(A1);
    const coreBottom = Math.max(...core.children.map((n) => n.y + n.height)) + 200;
    const coreLabel = frame("Label/Sign-in screens", { dir: "V", gap: 4, w: 1440 });
    add(coreLabel, await text("Sign In", "H2"));
    await para(coreLabel, "Demo sign-in: one click on an account, or email and password. Error state shown on the right.", "Body1", "Text/Secondary");
    core.appendChild(coreLabel);
    coreLabel.y = coreBottom;
    const c1 = S1.clone(), c2 = S2.clone();
    core.appendChild(c1);
    core.appendChild(c2);
    c1.y = c2.y = coreBottom + coreLabel.height + 32;
    c2.x = 1440 + 120;
    const bottom = Math.max(...proto.children.map((n) => n.y + n.height)) + 200;
    const label = frame(`Label/${NEW_ROW}`, { dir: "V", gap: 4, w: 1440 });
    add(label, await text(NEW_ROW, "H2"));
    await para(label, "Sign in as Maya (Agent) or Daniel (Supervisor), or with email and password. On Orders, the avatar opens the user menu: switch user or sign out.", "Body1", "Text/Secondary");
    proto.appendChild(label);
    label.y = bottom;
    const y = bottom + label.height + 32;
    [S1, S2, U1].forEach((f, i) => {
      proto.appendChild(f);
      f.x = i * (1440 + 120);
      f.y = y;
    });
    for (const s of [S1, S2]) {
      await hotspot(s, byName(s, "Account/Agent"), A1);
      await hotspot(s, byName(s, "Account/Supervisor"), D2);
    }
    await hotspot(S1, byName(S1, "SignIn"), A1);
    await hotspot(S2, byName(S2, "SignIn"), A1);
    await hotspot(A1, byName(appBar, "UserBadge"), U1, DISSOLVE(150));
    await hotspot(U1, byName(U1, "ClickAway"), A1, DISSOLVE(150));
    await hotspot(U1, byName(U1, "Menu/Switch"), D2);
    await hotspot(U1, byName(U1, "Menu/SignOut"), S1, SMART(250));
    const mineIds = /* @__PURE__ */ new Set([S1.id, S2.id, U1.id]);
    const flows = proto.flowStartingPoints.filter((f) => !mineIds.has(f.nodeId) && !f.name.startsWith("Flow 0"));
    proto.flowStartingPoints = [{ nodeId: S1.id, name: NEW_ROW }, ...flows];
    figma.viewport.scrollAndZoomIntoView([label, S1, S2, U1]);
  }

  // src/main.ts
  var PAGES = ["01 Theme & Tokens", "02 UI Components", "03 Core Screens", "04 Interactive Prototype"];
  async function step(label, fn) {
    figma.notify(`OpsDesk: ${label}\u2026`, { timeout: 1500 });
    console.log(`[OpsDesk] ${label}`);
    await fn();
  }
  async function main() {
    await step("Loading fonts", loadFonts);
    await figma.loadAllPagesAsync();
    const old = figma.root.children.filter((p) => PAGES.includes(p.name) || p.children.length === 0 && /^Page \d+$/.test(p.name));
    const pages = PAGES.map((name) => {
      const p = figma.createPage();
      p.name = name;
      return p;
    });
    await figma.setCurrentPageAsync(pages[0]);
    for (const p of old) p.remove();
    pages.forEach((p, i) => figma.root.insertChild(i, p));
    await step("Creating variables and styles", async () => {
      await cleanupTokens();
      await buildTokens();
    });
    await step("Drawing token reference", () => renderTokensPage(pages[0]));
    await figma.setCurrentPageAsync(pages[1]);
    await step("Building components", () => buildComponents(pages[1]));
    await figma.setCurrentPageAsync(pages[2]);
    await step("Assembling core screens", () => buildCoreScreens(pages[2]));
    await figma.setCurrentPageAsync(pages[3]);
    await step("Wiring the prototype", () => buildPrototype(pages[3]));
    figma.viewport.scrollAndZoomIntoView(pages[3].children);
    figma.closePlugin("OpsDesk prototype built \u2713");
  }
  async function signIn() {
    await step("Loading fonts", loadFonts);
    await step("Adding sign-in screens", addSignInScreens);
    figma.closePlugin("Sign-in screens added \u2713");
  }
  (figma.command === "sign-in" ? signIn() : main()).catch((e) => {
    var _a;
    const msg = e instanceof Error ? `${e.message}
${(_a = e.stack) != null ? _a : ""}` : String(e);
    console.error("[OpsDesk] failed:", msg);
    figma.closePlugin(`OpsDesk build failed: ${e instanceof Error ? e.message : String(e)}`);
  });
})();
