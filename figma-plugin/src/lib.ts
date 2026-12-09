// Small helpers for building MUI-style Auto Layout nodes bound to OpsDesk variables.

export const V: Record<string, Variable> = {}
export const S: Record<string, TextStyle> = {}
export const E: Record<string, EffectStyle> = {}
export const C: Record<string, ComponentNode> = {}

export const FONTS = {
  regular: { family: 'Roboto', style: 'Regular' } as FontName,
  medium: { family: 'Roboto', style: 'Medium' } as FontName,
  semibold: { family: 'Roboto', style: 'SemiBold' } as FontName,
  bold: { family: 'Roboto', style: 'Bold' } as FontName,
  mono: { family: 'Roboto Mono', style: 'Regular' } as FontName,
  monoMedium: { family: 'Roboto Mono', style: 'Medium' } as FontName,
}

export async function loadFonts(): Promise<void> {
  for (const key of Object.keys(FONTS) as (keyof typeof FONTS)[]) {
    try {
      await figma.loadFontAsync(FONTS[key])
    } catch (e) {
      // Older Roboto builds have no SemiBold: fall back to Medium (MUI's 500 weight).
      if (key === 'semibold') {
        FONTS.semibold = FONTS.medium
      } else if (key === 'monoMedium') {
        FONTS.monoMedium = FONTS.mono
      } else {
        throw new Error(`Font ${FONTS[key].family} ${FONTS[key].style} is not available`)
      }
    }
  }
}

export function hex(h: string, a = 1): RGBA {
  const n = parseInt(h.replace('#', ''), 16)
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a }
}

export function token(name: string): Variable {
  const v = V[name]
  if (!v) throw new Error(`Missing token ${name}`)
  return v
}

export function paintOf(name: string): SolidPaint {
  return figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', token(name))
}

export function fill(n: MinimalFillsMixin, name: string | null): void {
  n.fills = name ? [paintOf(name)] : []
}

export function stroke(n: MinimalStrokesMixin, name: string, weight = 1, align: 'INSIDE' | 'OUTSIDE' | 'CENTER' = 'INSIDE'): void {
  n.strokes = [paintOf(name)]
  n.strokeWeight = weight
  n.strokeAlign = align
}

/** Stroke on individual sides only, e.g. a bottom divider. */
export function sides(n: FrameNode | ComponentNode, name: string, s: { t?: number; r?: number; b?: number; l?: number }): void {
  n.strokes = [paintOf(name)]
  n.strokeAlign = 'INSIDE'
  n.strokeTopWeight = s.t ?? 0
  n.strokeRightWeight = s.r ?? 0
  n.strokeBottomWeight = s.b ?? 0
  n.strokeLeftWeight = s.l ?? 0
}

const SPACING: Record<number, string> = { 4: 'Spacing/4', 8: 'Spacing/8', 12: 'Spacing/12', 16: 'Spacing/16', 24: 'Spacing/24' }
const RADIUS: Record<number, string> = { 4: 'Radius/Small', 8: 'Radius/Medium', 999: 'Radius/Full' }

function bindNum(n: FrameNode | ComponentNode, field: VariableBindableNodeField, value: number, map: Record<number, string>): void {
  const name = map[value]
  if (name && V[name]) n.setBoundVariable(field, V[name])
}

export function radius(n: FrameNode | ComponentNode, r: number): void {
  n.cornerRadius = r
  for (const f of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'] as VariableBindableNodeField[]) {
    bindNum(n, f, r, RADIUS)
  }
}

export function bindSize(n: FrameNode | ComponentNode | InstanceNode, field: 'width' | 'height', name: string): void {
  if (V[name]) n.setBoundVariable(field, V[name])
}

export type Pad = number | [number, number] | [number, number, number, number]

export interface AL {
  dir?: 'H' | 'V'
  gap?: number
  p?: Pad
  align?: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN'
  cross?: 'MIN' | 'CENTER' | 'MAX'
  w?: number
  h?: number
  fill?: string | null
  radius?: number
  stroke?: string
  clip?: boolean
}

export function configure<T extends FrameNode | ComponentNode>(f: T, o: AL): T {
  f.layoutMode = o.dir === 'V' ? 'VERTICAL' : 'HORIZONTAL'
  f.itemSpacing = o.gap ?? 0
  if (o.gap) bindNum(f, 'itemSpacing', o.gap, SPACING)
  const p = o.p ?? 0
  const [t, r, b, l] = typeof p === 'number' ? [p, p, p, p] : p.length === 2 ? [p[0], p[1], p[0], p[1]] : p
  f.paddingTop = t; f.paddingRight = r; f.paddingBottom = b; f.paddingLeft = l
  bindNum(f, 'paddingTop', t, SPACING); bindNum(f, 'paddingRight', r, SPACING)
  bindNum(f, 'paddingBottom', b, SPACING); bindNum(f, 'paddingLeft', l, SPACING)
  f.primaryAxisAlignItems = o.align ?? 'MIN'
  f.counterAxisAlignItems = o.cross ?? 'MIN'
  f.resize(o.w ?? 100, o.h ?? 100)
  f.layoutSizingHorizontal = o.w !== undefined ? 'FIXED' : 'HUG'
  f.layoutSizingVertical = o.h !== undefined ? 'FIXED' : 'HUG'
  fill(f, o.fill ?? null)
  if (o.radius) radius(f, o.radius)
  if (o.stroke) stroke(f, o.stroke)
  f.clipsContent = o.clip ?? false
  return f
}

export function frame(name: string, o: AL = {}): FrameNode {
  const f = figma.createFrame()
  f.name = name
  return configure(f, o)
}

export function comp(name: string, o: AL = {}): ComponentNode {
  const c = figma.createComponent()
  c.name = name
  return configure(c, o)
}

/** Plain (non Auto Layout) frame, used for screens. */
export function canvas(name: string, w: number, h: number, fillToken: string | null): FrameNode {
  const f = figma.createFrame()
  f.name = name
  f.resize(w, h)
  fill(f, fillToken)
  f.clipsContent = true
  return f
}

export function add<T extends SceneNode>(parent: BaseNode & ChildrenMixin, child: T, o: { fillW?: boolean; fillH?: boolean } = {}): T {
  parent.appendChild(child)
  const c = child as unknown as LayoutMixin
  if (o.fillW) c.layoutSizingHorizontal = 'FILL'
  if (o.fillH) c.layoutSizingVertical = 'FILL'
  return child
}

export function spacer(parent: FrameNode | ComponentNode): FrameNode {
  const s = frame('Spacer', {})
  s.resize(1, 1)
  return add(parent, s, { fillW: parent.layoutMode === 'HORIZONTAL', fillH: parent.layoutMode === 'VERTICAL' })
}

export type StyleKey = 'H1' | 'H2' | 'H3' | 'Body1' | 'Body1Strong' | 'Body2' | 'Caption' | 'Mono' | 'MonoStrong' | 'Button' | 'TableHeader' | 'Chip'

export async function text(chars: string, style: StyleKey, color = 'Text/Primary', o: { name?: string; w?: number; align?: 'LEFT' | 'RIGHT' | 'CENTER' } = {}): Promise<TextNode> {
  const t = figma.createText()
  const s = S[style]
  t.fontName = s.fontName
  t.characters = chars
  await t.setTextStyleIdAsync(s.id)
  fill(t, color)
  t.name = o.name ?? chars.slice(0, 40)
  if (o.align) t.textAlignHorizontal = o.align
  if (o.w) {
    t.textAutoResize = 'HEIGHT'
    t.resize(o.w, t.height)
  }
  return t
}

/** Text that fills the width of its Auto Layout parent and wraps. */
export async function para(parent: FrameNode | ComponentNode, chars: string, style: StyleKey, color = 'Text/Primary', name?: string): Promise<TextNode> {
  const t = await text(chars, style, color, { name })
  add(parent, t, { fillW: true })
  t.textAutoResize = 'HEIGHT'
  return t
}

export function find<T extends SceneNode = SceneNode>(root: BaseNode & ChildrenMixin, name: string): T {
  const n = root.findOne((x) => x.name === name)
  if (!n) throw new Error(`Layer "${name}" not found in ${root.name}`)
  return n as T
}

export async function setText(root: BaseNode & ChildrenMixin, name: string, value: string): Promise<void> {
  const t = find<TextNode>(root, name)
  if (t.type !== 'TEXT') throw new Error(`${name} is not a text layer`)
  t.characters = value
}

export function icon(name: string, size = 20, color = 'Text/Secondary'): InstanceNode {
  const c = C[`Icon/${name}`]
  if (!c) throw new Error(`Missing icon ${name}`)
  const i = c.createInstance()
  i.name = `Icon/${name}`
  if (size !== 24) i.rescale(size / 24)
  recolor(i, color)
  return i
}

export function recolor(n: InstanceNode, color: string): void {
  for (const v of n.findAll((x) => x.type === 'VECTOR' || x.type === 'BOOLEAN_OPERATION')) {
    fill(v as VectorNode, color)
  }
}

/** Arrange components in a grid inside a component set, with padding. */
export function variantSet(name: string, comps: ComponentNode[], cols: number, gap = 16): ComponentSetNode {
  const set = figma.combineAsVariants(comps, figma.currentPage)
  set.name = name
  let x = 24, y = 24, rowH = 0, col = 0, maxW = 0
  for (const c of comps) {
    c.x = x; c.y = y
    rowH = Math.max(rowH, c.height)
    x += c.width + gap
    maxW = Math.max(maxW, x)
    col++
    if (col === cols) { col = 0; x = 24; y += rowH + gap; rowH = 0 }
  }
  const h = col === 0 ? y - gap + 24 : y + rowH + 24
  set.resizeWithoutConstraints(maxW - gap + 24, h)
  set.strokes = [{ type: 'SOLID', color: hex('#9747FF') }]
  set.dashPattern = [6, 4]
  set.strokeWeight = 1
  set.cornerRadius = 8
  return set
}

export const SMART = (ms = 250, easing: Easing['type'] = 'EASE_OUT'): Transition => ({ type: 'SMART_ANIMATE', easing: { type: easing }, duration: ms / 1000 })
export const DISSOLVE = (ms = 200): Transition => ({ type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: ms / 1000 })
