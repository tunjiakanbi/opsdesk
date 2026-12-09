// 01 Theme & Tokens — Figma Variables, text styles, effect styles and a visual reference sheet.
import { V, S, E, FONTS, hex, frame, add, text, fill, stroke, radius, canvas, StyleKey, para } from './lib'

export const COLORS: [string, string, number?, string?][] = [
  // [name, hex, alpha, note]
  ['Primary/Main', '#1976D2', 1, 'Brand action colour'],
  ['Primary/Dark', '#1565C0'],
  ['Primary/Light', '#42A5F5'],
  ['Primary/Contrast Text', '#FFFFFF'],
  ['Primary/Selected', '#1976D2', 0.08, 'Active nav, selected rows'],
  ['Primary/Outline', '#1976D2', 0.5, 'Outlined button border'],
  ['Primary/Bg', '#E3F2FD', 1, 'Shipped chip, avatars'],
  ['Primary/Text', '#0D47A1'],
  ['Secondary/Main', '#9C27B0'],
  ['Secondary/Contrast Text', '#FFFFFF'],
  ['Background/Default', '#F4F6F8', 1, 'App canvas'],
  ['Background/Paper', '#FFFFFF', 1, 'Cards, drawers, dialogs'],
  ['Background/Subtle', '#FAFAFA', 1, 'Table headers, note bubbles'],
  ['Text/Primary', '#000000', 0.87],
  ['Text/Secondary', '#000000', 0.6],
  ['Text/Disabled', '#000000', 0.38],
  ['Text/Inverse', '#FFFFFF'],
  ['Divider', '#000000', 0.12],
  ['Border/Input', '#000000', 0.23, 'Outlined input border'],
  ['Action/Hover', '#000000', 0.04],
  ['Action/Disabled Bg', '#000000', 0.12],
  ['Overlay/Scrim', '#000000', 0.5],
  ['Snackbar/Bg', '#323232'],
  ['Success/Main', '#2E7D32', 1, 'Approved / Completed'],
  ['Success/Bg', '#EDF7ED'],
  ['Success/Text', '#1E4620'],
  ['Warning/Main', '#ED6C02', 1, 'Pending Approval / $200+ alert'],
  ['Warning/Bg', '#FFF4E5'],
  ['Warning/Text', '#663C00'],
  ['Error/Main', '#D32F2F', 1, 'Rejected / Cancelled'],
  ['Error/Outline', '#D32F2F', 0.5],
  ['Error/Bg', '#FDEDED'],
  ['Error/Text', '#5F2120'],
  ['Info/Main', '#0288D1', 1, 'Processing'],
  ['Info/Dark', '#01579B'],
  ['Info/Bg', '#E5F6FD'],
  ['Info/Text', '#014361'],
]

const SIZES: [string, number, VariableScope[]][] = [
  ['Spacing/4', 4, ['GAP']], ['Spacing/8', 8, ['GAP']], ['Spacing/12', 12, ['GAP']], ['Spacing/16', 16, ['GAP']], ['Spacing/24', 24, ['GAP']],
  ['Size/Table Row', 36, ['WIDTH_HEIGHT']], ['Size/Table Header', 40, ['WIDTH_HEIGHT']], ['Size/Input Small', 40, ['WIDTH_HEIGHT']],
  ['Size/Sidebar', 240, ['WIDTH_HEIGHT']], ['Size/App Bar', 56, ['WIDTH_HEIGHT']], ['Size/Drawer', 520, ['WIDTH_HEIGHT']], ['Size/Dialog', 480, ['WIDTH_HEIGHT']],
]
const RADII: [string, number][] = [['Radius/Small', 4], ['Radius/Medium', 8], ['Radius/Full', 999]]

interface TypeDef { key: StyleKey; name: string; font: keyof typeof FONTS; size: number; lh: number; ls?: number; sample: string }
export const TYPE: TypeDef[] = [
  { key: 'H1', name: 'Heading/H1 Page Title', font: 'bold', size: 24, lh: 32, sample: 'Orders' },
  { key: 'H2', name: 'Heading/H2 Section', font: 'semibold', size: 18, lh: 28, sample: 'Refunds awaiting approval' },
  { key: 'H3', name: 'Heading/H3 Card · Drawer', font: 'semibold', size: 16, lh: 24, sample: 'Order ORD-10427' },
  { key: 'Body1', name: 'Body/Body 1', font: 'regular', size: 14, lh: 20, sample: 'Refund will be issued to the original payment method.' },
  { key: 'Body1Strong', name: 'Body/Body 1 Strong', font: 'medium', size: 14, lh: 20, sample: 'Sarah Chen' },
  { key: 'Body2', name: 'Body/Body 2 · Table Cell', font: 'regular', size: 13, lh: 18, sample: 'Dec 8, 2026, 9:42 AM' },
  { key: 'Caption', name: 'Body/Caption · Helper', font: 'regular', size: 12, lh: 16, sample: 'Agent limit: $200.00' },
  { key: 'Mono', name: 'Mono/ID & Currency', font: 'mono', size: 13, lh: 18, sample: 'ORD-10427   $1,249.00' },
  { key: 'MonoStrong', name: 'Mono/Emphasis', font: 'monoMedium', size: 14, lh: 20, sample: '$312.40' },
  { key: 'Button', name: 'Label/Button', font: 'medium', size: 14, lh: 20, ls: 0.1, sample: 'Approve & Issue Refund' },
  { key: 'TableHeader', name: 'Label/Table Header', font: 'medium', size: 13, lh: 18, sample: 'Total Amount' },
  { key: 'Chip', name: 'Label/Chip', font: 'medium', size: 12, lh: 16, sample: 'Pending Approval' },
]

export async function cleanupTokens(): Promise<void> {
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) {
    if (c.name.startsWith('OpsDesk /')) c.remove()
  }
  const prefixes = ['Heading/', 'Body/', 'Mono/', 'Label/', 'Elevation/']
  for (const s of await figma.getLocalTextStylesAsync()) if (prefixes.some((p) => s.name.startsWith(p))) s.remove()
  for (const s of await figma.getLocalEffectStylesAsync()) if (prefixes.some((p) => s.name.startsWith(p))) s.remove()
}

function collection(name: string): [VariableCollection, string] {
  const c = figma.variables.createVariableCollection(name)
  const mode = c.modes[0].modeId
  c.renameMode(mode, 'Light')
  return [c, mode]
}

export async function buildTokens(): Promise<void> {
  const [colors, cm] = collection('OpsDesk / Color')
  for (const [name, h, a] of COLORS) {
    const v = figma.variables.createVariable(name, colors, 'COLOR')
    v.setValueForMode(cm, hex(h, a ?? 1))
    V[name] = v
  }

  const [space, sm] = collection('OpsDesk / Spacing & Size')
  for (const [name, n, scopes] of SIZES) {
    const v = figma.variables.createVariable(name, space, 'FLOAT')
    v.setValueForMode(sm, n)
    v.scopes = scopes
    V[name] = v
  }

  const [rad, rm] = collection('OpsDesk / Radius')
  for (const [name, n] of RADII) {
    const v = figma.variables.createVariable(name, rad, 'FLOAT')
    v.setValueForMode(rm, n)
    v.scopes = ['CORNER_RADIUS']
    V[name] = v
  }

  const [typo, tm] = collection('OpsDesk / Typography')
  const sans = figma.variables.createVariable('Font Family/Sans', typo, 'STRING')
  sans.setValueForMode(tm, 'Roboto'); sans.scopes = ['FONT_FAMILY']
  const mono = figma.variables.createVariable('Font Family/Mono', typo, 'STRING')
  mono.setValueForMode(tm, 'Roboto Mono'); mono.scopes = ['FONT_FAMILY']
  V['Font Family/Sans'] = sans; V['Font Family/Mono'] = mono

  for (const t of TYPE) {
    const size = figma.variables.createVariable(`Font Size/${t.name.split('/')[1]}`, typo, 'FLOAT')
    size.setValueForMode(tm, t.size); size.scopes = ['FONT_SIZE']
    const s = figma.createTextStyle()
    s.name = t.name
    s.fontName = FONTS[t.font]
    s.fontSize = t.size
    s.lineHeight = { unit: 'PIXELS', value: t.lh }
    s.letterSpacing = { unit: 'PIXELS', value: t.ls ?? 0 }
    s.setBoundVariable('fontSize', size)
    s.setBoundVariable('fontFamily', t.font.startsWith('mono') ? mono : sans)
    S[t.key] = s
  }

  const shadow = (y: number, blur: number, a: number): DropShadowEffect => ({
    type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a }, offset: { x: 0, y }, radius: blur, spread: 0, visible: true, blendMode: 'NORMAL',
  })
  const effects: [string, Effect[], string][] = [
    ['Elevation/0 Flat', [], 'Default. Use 1px Divider borders instead of shadows.'],
    ['Elevation/1 Toast', [shadow(3, 8, 0.2)], 'Snackbars'],
    ['Elevation/2 Drawer', [shadow(8, 24, 0.12)], 'Right-side drawers'],
    ['Elevation/3 Dialog', [shadow(12, 32, 0.18)], 'Centered dialogs'],
  ]
  for (const [name, fx, desc] of effects) {
    const e = figma.createEffectStyle()
    e.name = name
    e.effects = fx
    e.description = desc
    E[name.split(' ')[0].replace('Elevation/', '')] = e
  }
}

// ---------- Reference sheet on page 01 ----------

async function section(title: string, desc: string, w = 1360): Promise<FrameNode> {
  const f = frame(title, { dir: 'V', gap: 24, p: 40, w, fill: 'Background/Paper', radius: 8, stroke: 'Divider' })
  add(f, await text(title, 'H2'))
  await para(f, desc, 'Body1', 'Text/Secondary')
  return f
}

export async function renderTokensPage(page: PageNode): Promise<void> {
  const root = canvas('Theme & Tokens', 1440, 100, 'Background/Default')
  page.appendChild(root)
  const col = frame('Sheet', { dir: 'V', gap: 40, p: 40, w: 1440 })
  root.appendChild(col)

  const head = frame('Header', { dir: 'V', gap: 8 })
  add(head, await text('OpsDesk — Theme & Tokens', 'H1'))
  add(head, await text('Single source of truth for every screen. Values follow Material UI defaults on an 8px grid. Edit the Variables, not the layers.', 'Body1', 'Text/Secondary'))
  add(col, head)

  // Colours
  const colors = await section('Color', 'Palette and semantic status colours (OpsDesk / Color collection). Status chips and alerts use the Bg + Text pairs, which pass WCAG 2.2 AA contrast.')
  const groups = new Map<string, typeof COLORS>()
  for (const c of COLORS) {
    const g = c[0].includes('/') ? c[0].split('/')[0] : 'Other'
    groups.set(g, [...(groups.get(g) ?? []), c])
  }
  for (const [g, list] of groups) {
    const row = frame(`Group/${g}`, { dir: 'V', gap: 12, w: 1280 })
    add(row, await text(g, 'Body1Strong'))
    const sw = frame('Swatches', { gap: 16, w: 1280 })
    sw.layoutWrap = 'WRAP'
    sw.counterAxisSpacing = 16
    for (const [name, h, a, note] of list) {
      const card = frame(name, { dir: 'V', gap: 4, w: 150 })
      const chip = frame('Swatch', { w: 150, h: 56, radius: 8, stroke: 'Divider' })
      fill(chip, name)
      add(card, chip)
      add(card, await text(name.split('/').slice(1).join('/') || name, 'Body2'))
      add(card, await text(`${h}${a !== undefined && a < 1 ? ` · ${Math.round(a * 100)}%` : ''}`, 'Mono', 'Text/Secondary'))
      if (note) await para(card, note, 'Caption', 'Text/Secondary')
      add(sw, card)
    }
    add(row, sw, { fillW: true })
    add(colors, row, { fillW: true })
  }
  add(col, colors)

  // Typography
  const typo = await section('Typography', 'Roboto for UI text, Roboto Mono for IDs and currency so digits line up in columns (tabular). Sizes are bound to the OpsDesk / Typography collection.')
  for (const t of TYPE) {
    const row = frame(t.name, { gap: 24, cross: 'CENTER' })
    const meta = frame('Meta', { dir: 'V', gap: 2, w: 280 })
    add(meta, await text(t.name, 'Body1Strong'))
    add(meta, await text(`${FONTS[t.font].family} ${FONTS[t.font].style} · ${t.size}/${t.lh}`, 'Caption', 'Text/Secondary'))
    add(row, meta)
    add(row, await text(t.sample, t.key))
    add(typo, row, { fillW: true })
  }
  add(col, typo)

  // Spacing & size
  const sp = await section('Spacing, Density & Radius', 'Spacing variables bind to Auto Layout padding and gaps. Tables are compact (36px rows, 40px header); inputs are MUI size="small" (40px).')
  const bars = frame('Spacing', { gap: 32, cross: 'MAX' })
  for (const [name, n] of SIZES.filter((s) => s[0].startsWith('Spacing'))) {
    const b = frame(name, { dir: 'V', gap: 8, cross: 'CENTER' })
    const box = frame('Box', { w: n, h: n })
    fill(box, 'Primary/Main')
    add(b, box)
    add(b, await text(`${n}px`, 'Caption', 'Text/Secondary'))
    add(bars, b)
  }
  add(sp, bars)
  const sizes = frame('Sizes', { gap: 16, w: 1280 })
  sizes.layoutWrap = 'WRAP'
  sizes.counterAxisSpacing = 12
  for (const [name, n] of SIZES.filter((s) => s[0].startsWith('Size'))) {
    const pill = frame(name, { gap: 8, p: [8, 12], radius: 4, stroke: 'Divider' })
    add(pill, await text(name.replace('Size/', ''), 'Body2'))
    add(pill, await text(`${n}px`, 'Mono', 'Primary/Main'))
    add(sizes, pill)
  }
  add(sp, sizes, { fillW: true })
  const radii = frame('Radii', { gap: 24 })
  for (const [name, r] of RADII) {
    const b = frame(name, { dir: 'V', gap: 8, cross: 'CENTER' })
    const box = frame('Box', { w: 96, h: 48, stroke: 'Primary/Main' })
    radius(box, r === 999 ? 24 : r)
    fill(box, 'Primary/Selected')
    add(b, box)
    add(b, await text(`${name.replace('Radius/', '')} · ${r === 999 ? 'pill' : `${r}px`}`, 'Caption', 'Text/Secondary'))
    add(radii, b)
  }
  add(sp, radii)
  await para(sp, 'Radius: 4px for inputs and buttons, 8px for cards and dialogs, pill for status chips. Borders: 1px Divider instead of heavy shadows.', 'Body2', 'Text/Secondary')
  add(col, sp)

  // Elevation
  const el = await section('Elevation', 'Flat by default. Shadows only lift temporary surfaces above the page.')
  const els = frame('Elevations', { gap: 32 })
  for (const key of ['0', '1', '2', '3']) {
    const style = E[key]
    const b = frame(style.name, { dir: 'V', gap: 12, cross: 'CENTER' })
    const box = frame('Surface', { w: 160, h: 96, radius: 8, fill: 'Background/Paper' })
    if (key === '0') stroke(box, 'Divider')
    await box.setEffectStyleIdAsync(style.id)
    add(b, box)
    add(b, await text(style.name.replace('Elevation/', ''), 'Body2'))
    add(b, await text(style.description, 'Caption', 'Text/Secondary', { w: 160, align: 'CENTER' }))
    add(els, b)
  }
  add(el, els)
  add(col, el)

  col.layoutSizingVertical = 'HUG'
  root.resize(1440, col.height)
}
