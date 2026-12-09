// 02 UI Components — MUI-aligned master components and variants.
import {
  C, E, comp, frame, add, text, para, fill, stroke, sides, spacer, icon, recolor, variantSet, setText, find, bindSize, SMART,
} from './lib'
import { FOCUS, USERS, CUSTOMER_HISTORY, OrderStatus, RefundStatus } from './data'

// ---------- Registries used by screens ----------
export const BTN: Record<string, ComponentNode> = {}
export const CHIP: Record<string, ComponentNode> = {}
export const TF: Record<string, ComponentNode> = {}
export const ALERT: Record<string, ComponentNode> = {}
export const SNACK: Record<string, ComponentNode> = {}
export const AVATAR: Record<string, ComponentNode> = {}
export const NAV: Record<string, ComponentNode> = {}
export const SIDEBAR: Record<string, ComponentNode> = {}
export const APPBAR: Record<string, ComponentNode> = {}
export const HCELL: Record<string, ComponentNode> = {}
export const HEADER: Record<string, ComponentNode> = {}
export const ROW: Record<string, Record<string, ComponentNode>> = {}
export const TOOLBAR: Record<string, ComponentNode> = {}
export const DRAWER: Record<string, ComponentNode> = {}
export const DIALOG: Record<string, ComponentNode> = {}
export const MISC: Record<string, ComponentNode> = {}

// ---------- Layout of page 02 ----------
let cursorY = 0
async function put(node: SceneNode, title: string, note: string): Promise<void> {
  const label = frame(`Label/${title}`, { dir: 'V', gap: 4, w: 1200 })
  add(label, await text(title, 'H2'))
  await para(label, note, 'Body2', 'Text/Secondary')
  label.x = 0; label.y = cursorY
  node.x = 0; node.y = cursorY + label.height + 16
  cursorY = node.y + node.height + 120
}

// ---------- Icons (Material Icons, Apache 2.0) ----------
const ICONS: Record<string, string> = {
  search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  arrow_drop_down: 'M7 10l5 5 5-5z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  warning: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
  check_circle: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  info: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
  error: 'M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z',
  arrow_downward: 'M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z',
  unfold_more: 'M12 5.83L15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z',
  chevron_left: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
  chevron_right: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  calendar: 'M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z',
  orders: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z',
  refunds: 'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z',
  people: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  history: 'M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
  add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  more_vert: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
}

async function buildIcons(): Promise<FrameNode> {
  const row = frame('Icons', { gap: 16, p: 24, w: 1200, fill: 'Background/Paper', radius: 8, stroke: 'Divider' })
  row.layoutSizingVertical = 'HUG'
  row.layoutWrap = 'WRAP'
  for (const [name, d] of Object.entries(ICONS)) {
    const svg = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#000000"/></svg>`)
    const c = figma.createComponentFromNode(svg)
    c.name = `Icon/${name}`
    c.fills = []
    for (const v of c.findAll((x) => x.type === 'VECTOR')) {
      fill(v as VectorNode, 'Text/Secondary')
      ;(v as VectorNode).constraints = { horizontal: 'SCALE', vertical: 'SCALE' }
    }
    C[c.name] = c
    add(row, c)
  }
  return row
}

// ---------- Buttons ----------
type BtnType = 'Contained' | 'Outlined' | 'Text' | 'Success' | 'Error Outlined' | 'Disabled'
const BTN_STYLE: Record<BtnType, { fill?: string; stroke?: string; text: string }> = {
  Contained: { fill: 'Primary/Main', text: 'Primary/Contrast Text' },
  Outlined: { stroke: 'Primary/Outline', text: 'Primary/Main' },
  Text: { text: 'Primary/Main' },
  Success: { fill: 'Success/Main', text: 'Text/Inverse' },
  'Error Outlined': { stroke: 'Error/Outline', text: 'Error/Main' },
  Disabled: { fill: 'Action/Disabled Bg', text: 'Text/Disabled' },
}

async function buildButtons(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const size of ['Medium', 'Small']) {
    for (const type of Object.keys(BTN_STYLE) as BtnType[]) {
      const st = BTN_STYLE[type]
      const h = size === 'Medium' ? 36 : 30
      const c = comp(`Type=${type}, Size=${size}`, { gap: 8, p: [0, size === 'Medium' ? 16 : 12], h, cross: 'CENTER', align: 'CENTER', radius: 4 })
      if (st.fill) fill(c, st.fill)
      if (st.stroke) stroke(c, st.stroke)
      const t = await text(size === 'Medium' ? 'Button' : 'Small', 'Button', st.text, { name: 'Label' })
      if (size === 'Small') t.fontSize = 13
      add(c, t)
      BTN[`${type}/${size}`] = c
      comps.push(c)
    }
  }
  return variantSet('MUI/Button', comps, 6)
}

export async function btn(type: BtnType, size: 'Medium' | 'Small', label: string, name?: string): Promise<InstanceNode> {
  const i = BTN[`${type}/${size}`].createInstance()
  await setText(i, 'Label', label)
  i.name = name ?? label
  return i
}

// ---------- Status chips ----------
const ORDER_CHIPS: [OrderStatus, string][] = [['Pending', 'Warning'], ['Processing', 'Info'], ['Shipped', 'Primary'], ['Delivered', 'Success'], ['Cancelled', 'Error']]
const REFUND_CHIPS: [RefundStatus, string][] = [['Approved', 'Success'], ['Pending Approval', 'Warning'], ['Rejected', 'Error']]

async function chipSet(name: string, list: [string, string][]): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const [status, tone] of list) {
    const c = comp(`Status=${status}`, { gap: 6, p: [0, 10], h: 24, cross: 'CENTER', radius: 999, fill: `${tone}/Bg` })
    const dot = figma.createEllipse()
    dot.name = 'Dot'
    dot.resize(8, 8)
    fill(dot, `${tone}/Main`)
    add(c, dot)
    add(c, await text(status, 'Chip', `${tone}/Text`, { name: 'Label' }))
    CHIP[status] = c
    comps.push(c)
  }
  return variantSet(name, comps, list.length)
}

export function chip(status: string): InstanceNode {
  const i = CHIP[status].createInstance()
  i.name = 'Chip'
  return i
}

// ---------- Small text fields ----------
type TFType = 'Text' | 'Currency' | 'Select' | 'Date' | 'Search' | 'Multiline'
type TFState = 'Default' | 'Focused' | 'Warning'

async function buildTextFields(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  const types: TFType[] = ['Text', 'Currency', 'Select', 'Date', 'Search', 'Multiline']
  const sample: Record<TFType, [string, string]> = {
    Text: ['Label', 'Value'], Currency: ['Refund amount', '0.00'], Select: ['Reason', 'Select a reason'],
    Date: ['Date range', 'Dec 1 – Dec 9, 2026'], Search: ['Search', 'Search…'], Multiline: ['Internal note', 'Add context for the audit log'],
  }
  for (const state of ['Default', 'Focused', 'Warning'] as TFState[]) {
    for (const type of types) {
      const c = comp(`Type=${type}, State=${state}`, { dir: 'V', gap: 4, w: 280 })
      add(c, await text(sample[type][0], 'Caption', state === 'Focused' ? 'Primary/Main' : state === 'Warning' ? 'Warning/Text' : 'Text/Secondary', { name: 'Label' }))
      const multi = type === 'Multiline'
      const box = frame('Box', { gap: 8, p: multi ? [10, 12] : [0, 12], h: multi ? 88 : 40, cross: multi ? 'MIN' : 'CENTER', radius: 4, fill: 'Background/Paper' })
      if (!multi) bindSize(box, 'height', 'Size/Input Small')
      if (state === 'Default') stroke(box, 'Border/Input')
      else stroke(box, state === 'Focused' ? 'Primary/Main' : 'Warning/Main', 2)
      add(c, box, { fillW: true })
      if (type === 'Search') add(box, icon('search', 20))
      if (type === 'Currency') add(box, await text('$', 'Mono', 'Text/Secondary', { name: 'Prefix' }))
      const v = await text(sample[type][1], type === 'Currency' ? 'Mono' : 'Body1', 'Text/Primary', { name: 'Value' })
      add(box, v, { fillW: true })
      if (multi) v.textAutoResize = 'HEIGHT'
      if (type === 'Select') add(box, icon('arrow_drop_down', 24))
      if (type === 'Date') add(box, icon('calendar', 18))
      if (state === 'Warning') add(box, icon('warning', 18, 'Warning/Main'))
      const helper = await text('Helper text', 'Caption', state === 'Warning' ? 'Warning/Text' : 'Text/Secondary', { name: 'Helper' })
      add(c, helper)
      helper.visible = state === 'Warning'
      TF[`${type}/${state}`] = c
      comps.push(c)
    }
  }
  return variantSet('MUI/TextField/Small', comps, 6)
}

export async function field(type: TFType, state: TFState, label: string | null, value: string, o: { helper?: string; placeholder?: boolean; name?: string } = {}): Promise<InstanceNode> {
  const i = TF[`${type}/${state}`].createInstance()
  i.name = o.name ?? `Field/${label ?? type}`
  const l = find<TextNode>(i, 'Label')
  if (label === null) l.visible = false
  else l.characters = label
  const v = find<TextNode>(i, 'Value')
  v.characters = value
  if (o.placeholder) fill(v, 'Text/Secondary')
  if (o.helper) {
    const h = find<TextNode>(i, 'Helper')
    h.characters = o.helper
    h.visible = true
  }
  return i
}

// ---------- Alerts & snackbars ----------
const SEVERITY: Record<string, string> = { Warning: 'warning', Info: 'info', Success: 'check_circle', Error: 'error' }

async function buildAlerts(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const sev of Object.keys(SEVERITY)) {
    const c = comp(`Severity=${sev}`, { gap: 12, p: [12, 16], w: 432, radius: 4, fill: `${sev}/Bg` })
    add(c, icon(SEVERITY[sev], 22, `${sev}/Main`))
    const body = frame('Content', { dir: 'V', gap: 2 })
    add(c, body, { fillW: true })
    add(body, await text('Alert title', 'Body1Strong', `${sev}/Text`, { name: 'Title' }), { fillW: true })
    await para(body, 'Supporting message for this alert.', 'Body2', `${sev}/Text`, 'Message')
    ALERT[sev] = c
    comps.push(c)
  }
  return variantSet('MUI/Alert', comps, 2)
}

export async function alert(sev: string, title: string, message: string): Promise<InstanceNode> {
  const i = ALERT[sev].createInstance()
  i.name = `Alert/${sev}`
  await setText(i, 'Title', title)
  await setText(i, 'Message', message)
  return i
}

async function buildSnackbars(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const [sev, bg, ic] of [['Success', 'Success/Main', 'check_circle'], ['Info', 'Info/Dark', 'info']]) {
    const c = comp(`Severity=${sev}`, { gap: 12, p: [12, 16], cross: 'CENTER', radius: 4, fill: bg })
    await c.setEffectStyleIdAsync(E['1'].id)
    add(c, icon(ic, 20, 'Text/Inverse'))
    add(c, await text('Snackbar message', 'Body1', 'Text/Inverse', { name: 'Message' }))
    add(c, icon('close', 18, 'Text/Inverse'))
    SNACK[sev] = c
    comps.push(c)
  }
  return variantSet('MUI/Snackbar', comps, 2)
}

export async function toast(sev: 'Success' | 'Info', message: string): Promise<InstanceNode> {
  const i = SNACK[sev].createInstance()
  i.name = 'Toast'
  await setText(i, 'Message', message)
  return i
}

// ---------- Avatar ----------
async function buildAvatars(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const [size, px] of [['Small', 28], ['Medium', 40]] as [string, number][]) {
    const c = comp(`Size=${size}`, { w: px, h: px, align: 'CENTER', cross: 'CENTER', radius: 999, fill: 'Primary/Bg' })
    add(c, await text('MP', size === 'Small' ? 'Chip' : 'Body1Strong', 'Primary/Text', { name: 'Initials' }))
    AVATAR[size] = c
    comps.push(c)
  }
  return variantSet('MUI/Avatar', comps, 2)
}

export async function avatar(size: 'Small' | 'Medium', initials: string): Promise<InstanceNode> {
  const i = AVATAR[size].createInstance()
  i.name = 'Avatar'
  await setText(i, 'Initials', initials)
  return i
}

// ---------- App shell ----------
export type Nav = 'Orders' | 'Refunds Queue' | 'Customers' | 'Audit Log'
const NAV_ITEMS: [Nav, string][] = [['Orders', 'orders'], ['Refunds Queue', 'refunds'], ['Customers', 'people'], ['Audit Log', 'history']]

async function buildNavItems(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const state of ['Default', 'Active']) {
    const active = state === 'Active'
    const c = comp(`State=${state}`, { gap: 12, p: [0, 12], w: 224, h: 40, cross: 'CENTER', radius: 4, fill: active ? 'Primary/Selected' : null })
    const ic = icon('orders', 20, active ? 'Primary/Main' : 'Text/Secondary')
    ic.name = 'Icon'
    add(c, ic)
    add(c, await text('Orders', active ? 'Body1Strong' : 'Body1', active ? 'Primary/Main' : 'Text/Primary', { name: 'Label' }))
    NAV[state] = c
    comps.push(c)
  }
  return variantSet('App/NavItem', comps, 2)
}

async function buildSidebars(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const [activeNav] of NAV_ITEMS) {
    const c = comp(`Active=${activeNav}`, { dir: 'V', w: 240, h: 900, fill: 'Background/Paper' })
    bindSize(c, 'width', 'Size/Sidebar')
    sides(c, 'Divider', { r: 1 })
    const brand = frame('Brand', { gap: 12, p: [0, 20], h: 56, cross: 'CENTER' })
    sides(brand, 'Divider', { b: 1 })
    const logo = frame('Logo', { w: 28, h: 28, align: 'CENTER', cross: 'CENTER', radius: 4, fill: 'Primary/Main' })
    add(logo, await text('O', 'Body1Strong', 'Primary/Contrast Text'))
    add(brand, logo)
    add(brand, await text('OpsDesk', 'H3'))
    add(c, brand, { fillW: true })
    const nav = frame('Nav', { dir: 'V', gap: 4, p: [12, 8] })
    for (const [label, ic] of NAV_ITEMS) {
      const active = label === activeNav
      const i = NAV[active ? 'Active' : 'Default'].createInstance()
      i.name = `Nav/${label}`
      await setText(i, 'Label', label)
      const iconInst = find<InstanceNode>(i, 'Icon')
      iconInst.swapComponent(C[`Icon/${ic}`])
      recolor(iconInst, active ? 'Primary/Main' : 'Text/Secondary')
      add(nav, i)
    }
    add(c, nav, { fillW: true })
    spacer(c)
    const foot = frame('Footer', { p: [16, 20] })
    add(foot, await text('OpsDesk · Prototype v0.1', 'Caption', 'Text/Secondary'))
    add(c, foot, { fillW: true })
    SIDEBAR[activeNav] = c
    comps.push(c)
  }
  return variantSet('App/Sidebar', comps, 4, 24)
}

async function buildAppBars(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const role of ['Agent', 'Supervisor'] as const) {
    const c = comp(`Role=${role}`, { gap: 16, p: [0, 24], w: 1200, h: 56, cross: 'CENTER', fill: 'Background/Paper' })
    bindSize(c, 'height', 'Size/App Bar')
    sides(c, 'Divider', { b: 1 })
    const s = await field('Search', 'Default', null, 'Search orders, customers, refunds…', { placeholder: true, name: 'GlobalSearch' })
    add(c, s)
    s.resize(360, s.height)
    spacer(c)

    const switcher = frame('RoleSwitcher', { gap: 8, cross: 'CENTER' })
    add(switcher, await text('Viewing as', 'Caption', 'Text/Secondary'))
    const seg = frame('Segments', { radius: 4, stroke: 'Border/Input', clip: true })
    for (const r of ['Agent', 'Supervisor']) {
      const on = r === role
      const s2 = frame(`Role/${r}`, { gap: 6, p: [6, 12], cross: 'CENTER', fill: on ? 'Primary/Selected' : null })
      if (r === 'Agent') sides(s2, 'Border/Input', { r: 1 })
      if (on) add(s2, icon('check_circle', 16, 'Primary/Main'))
      add(s2, await text(r, on ? 'Body1Strong' : 'Body1', on ? 'Primary/Main' : 'Text/Secondary'))
      add(seg, s2)
    }
    add(switcher, seg)
    add(c, switcher)

    const user = USERS[role === 'Agent' ? 'agent' : 'supervisor']
    const badge = frame('UserBadge', { gap: 8, cross: 'CENTER' })
    add(badge, await avatar('Small', user.initials))
    const who = frame('Who', { dir: 'V' })
    add(who, await text(user.name, 'Body1Strong'))
    add(who, await text(user.role, 'Caption', 'Text/Secondary'))
    add(badge, who)
    add(c, badge)
    APPBAR[role] = c
    comps.push(c)
  }
  return variantSet('App/AppBar', comps, 1, 24)
}

// ---------- Compact DataGrid ----------
export type ColKind = 'text' | 'strong' | 'mono' | 'monoWarn' | 'chip' | 'actor' | 'chevron' | 'orderActions' | 'queueActions'
export interface Col { key: string; label: string; w?: number; kind: ColKind; right?: boolean; sort?: 'None' | 'Desc' }

export const COLS: Record<string, Col[]> = {
  Orders: [
    { key: 'id', label: 'Order ID', w: 140, kind: 'mono', sort: 'None' },
    { key: 'customer', label: 'Customer', w: 240, kind: 'text', sort: 'None' },
    { key: 'status', label: 'Status', w: 180, kind: 'chip', sort: 'None' },
    { key: 'created', label: 'Created Date', w: 220, kind: 'text', sort: 'Desc' },
    { key: 'total', label: 'Total Amount', w: 160, kind: 'mono', right: true, sort: 'None' },
    { key: 'actions', label: 'Actions', kind: 'orderActions', right: true },
  ],
  Customers: [
    { key: 'name', label: 'Name', w: 240, kind: 'strong', sort: 'None' },
    { key: 'email', label: 'Email', w: 300, kind: 'text', sort: 'None' },
    { key: 'orders', label: 'Total Orders', w: 140, kind: 'text', right: true, sort: 'None' },
    { key: 'ltv', label: 'Lifetime Value', w: 180, kind: 'mono', right: true, sort: 'None' },
    { key: 'last', label: 'Last Order Date', w: 180, kind: 'text', sort: 'Desc' },
    { key: 'open', label: '', kind: 'chevron', right: true },
  ],
  Refunds: [
    { key: 'id', label: 'Refund ID', w: 110, kind: 'mono', sort: 'None' },
    { key: 'order', label: 'Order ID', w: 120, kind: 'mono', sort: 'None' },
    { key: 'agent', label: 'Requesting Agent', w: 160, kind: 'text', sort: 'None' },
    { key: 'amount', label: 'Amount', w: 130, kind: 'monoWarn', right: true, sort: 'Desc' },
    { key: 'reason', label: 'Reason', w: 220, kind: 'text', sort: 'None' },
    { key: 'status', label: 'Status', w: 170, kind: 'chip', sort: 'None' },
    { key: 'actions', label: 'Actions', kind: 'queueActions', right: true },
  ],
  Audit: [
    { key: 'ts', label: 'Timestamp', w: 200, kind: 'mono', sort: 'Desc' },
    { key: 'actor', label: 'Actor', w: 240, kind: 'actor', sort: 'None' },
    { key: 'action', label: 'Action Type', w: 180, kind: 'strong', sort: 'None' },
    { key: 'target', label: 'Target ID', w: 130, kind: 'mono', sort: 'None' },
    { key: 'details', label: 'Details', kind: 'text' },
  ],
}

async function buildHeaderCells(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  for (const sort of ['None', 'Desc']) {
    for (const align of ['Left', 'Right']) {
      const c = comp(`Sort=${sort}, Align=${align}`, { gap: 4, p: [0, 16], w: 160, h: 40, cross: 'CENTER', align: align === 'Right' ? 'MAX' : 'MIN' })
      const lbl = await text('Column', 'TableHeader', 'Text/Secondary', { name: 'Label' })
      const ic = icon(sort === 'Desc' ? 'arrow_downward' : 'unfold_more', 16, sort === 'Desc' ? 'Text/Primary' : 'Text/Disabled')
      ic.name = 'SortIcon'
      if (align === 'Right') { add(c, ic); add(c, lbl) } else { add(c, lbl); add(c, ic) }
      HCELL[`${sort}/${align}`] = c
      comps.push(c)
    }
  }
  return variantSet('DataGrid/HeaderCell', comps, 4)
}

async function buildHeader(table: string): Promise<ComponentNode> {
  const c = comp(`DataGrid/Header/${table}`, { w: 1152, h: 40, cross: 'CENTER', fill: 'Background/Subtle' })
  bindSize(c, 'height', 'Size/Table Header')
  sides(c, 'Divider', { b: 1 })
  for (const col of COLS[table]) {
    if (!col.sort) {
      const cell = frame(`Header/${col.key}`, { p: [0, 16], h: 40, cross: 'CENTER', align: col.right ? 'MAX' : 'MIN' })
      add(cell, await text(col.label || ' ', 'TableHeader', 'Text/Secondary', { name: 'Label' }))
      add(c, cell, { fillW: true })
      continue
    }
    const i = HCELL[`${col.sort}/${col.right ? 'Right' : 'Left'}`].createInstance()
    i.name = `Header/${col.key}`
    await setText(i, 'Label', col.label)
    add(c, i)
    if (col.w) i.resize(col.w, 40)
    else i.layoutSizingHorizontal = 'FILL'
  }
  HEADER[table] = c
  return c
}

async function cell(row: ComponentNode, col: Col, state: string): Promise<void> {
  const f = frame(`Cell/${col.key}`, { gap: 6, p: [0, 16], w: col.w, h: 36, cross: 'CENTER', align: col.right ? 'MAX' : 'MIN' })
  add(row, f, col.w ? {} : { fillW: true })
  const sample: Record<string, string> = { id: 'ID-0000', status: 'Pending' }
  switch (col.kind) {
    case 'text': add(f, await text(col.label, 'Body2', 'Text/Primary', { name: col.key })); break
    case 'strong': add(f, await text(col.label, 'Body1Strong', 'Text/Primary', { name: col.key })); break
    case 'mono': add(f, await text(sample[col.key] ?? '$0.00', 'Mono', 'Text/Primary', { name: col.key })); break
    case 'monoWarn':
      add(f, icon('warning', 16, 'Warning/Main'))
      add(f, await text('$0.00', 'MonoStrong', 'Text/Primary', { name: col.key }))
      break
    case 'chip': { const ch = chip('Pending'); ch.name = col.key; add(f, ch); break }
    case 'actor':
      add(f, await text('Name', 'Body2', 'Text/Primary', { name: col.key }))
      add(f, await text('Agent', 'Caption', 'Text/Secondary', { name: 'actorRole' }))
      break
    case 'chevron': add(f, icon('chevron_right', 20)); break
    case 'orderActions': add(f, await btn('Text', 'Small', 'View', 'View')); break
    case 'queueActions':
      if (state === 'Pending') {
        f.itemSpacing = 8
        add(f, await btn('Success', 'Small', 'Approve', 'Approve'))
        add(f, await btn('Error Outlined', 'Small', 'Reject', 'Reject'))
      } else if (state === 'Approved') {
        add(f, icon('check_circle', 16, 'Success/Main'))
        add(f, await text(`Approved by ${USERS.supervisor.name}`, 'Caption', 'Success/Text', { name: 'Decision' }))
      } else {
        add(f, await text('Awaiting Supervisor', 'Caption', 'Text/Secondary', { name: 'Decision' }))
      }
      break
  }
}

const ROW_STATES: Record<string, [string, string | null][]> = {
  Orders: [['Default', 'Background/Paper'], ['Hover', 'Action/Hover'], ['Selected', 'Primary/Selected']],
  Customers: [['Default', 'Background/Paper'], ['Hover', 'Action/Hover'], ['Selected', 'Primary/Selected']],
  Refunds: [['Pending', 'Background/Paper'], ['Approved', 'Success/Bg'], ['ReadOnly', 'Background/Paper']],
  Audit: [['Default', 'Background/Paper'], ['New', 'Success/Bg']],
}

async function buildRows(table: string): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  ROW[table] = {}
  for (const [state, bg] of ROW_STATES[table]) {
    const c = comp(`State=${state}`, { w: 1152, h: 36, cross: 'CENTER', fill: bg })
    bindSize(c, 'height', 'Size/Table Row')
    sides(c, 'Divider', { b: 1 })
    if (table === 'Refunds') {
      const accent = frame('Accent', { w: 3, h: 36, fill: state === 'Approved' ? 'Success/Main' : 'Warning/Main' })
      add(c, accent)
    }
    for (const col of COLS[table]) await cell(c, col, state)
    ROW[table][state] = c
    comps.push(c)
  }
  const set = variantSet(`DataGrid/Row/${table}`, comps, 1)
  // Prototype hover state between variants
  if (ROW[table].Hover) {
    await ROW[table].Default.setReactionsAsync([{
      trigger: { type: 'ON_HOVER' },
      actions: [{ type: 'NODE', destinationId: ROW[table].Hover.id, navigation: 'CHANGE_TO', transition: SMART(120) }],
    }])
  }
  return set
}

export async function row(table: string, state: string, values: Record<string, string>): Promise<InstanceNode> {
  const i = ROW[table][state].createInstance()
  for (const col of COLS[table]) {
    const v = values[col.key]
    if (v === undefined) continue
    if (col.kind === 'chip') {
      find<InstanceNode>(i, col.key).swapComponent(CHIP[v])
    } else {
      await setText(i, col.key, v)
    }
  }
  if (values.actorRole) await setText(i, 'actorRole', values.actorRole)
  return i
}

async function buildToolbars(): Promise<ComponentSetNode> {
  const comps: ComponentNode[] = []
  const specs: Record<string, (c: ComponentNode) => Promise<void>> = {
    Orders: async (c) => {
      add(c, await field('Select', 'Default', 'Status', 'All statuses', { name: 'Filter/Status' }))
      add(c, await field('Date', 'Default', 'Created', 'Dec 1 – Dec 9, 2026', { name: 'Filter/Date' }))
      add(c, await field('Search', 'Default', 'Search', 'Order ID or customer', { placeholder: true, name: 'Filter/Search' }))
    },
    Customers: async (c) => {
      add(c, await field('Search', 'Default', 'Search', 'Name or email', { placeholder: true, name: 'Filter/Search' }))
      add(c, await field('Select', 'Default', 'Segment', 'All customers', { name: 'Filter/Segment' }))
    },
    Refunds: async (c) => {
      add(c, await field('Select', 'Default', 'Status', 'Pending Approval', { name: 'Filter/Status' }))
      add(c, await field('Select', 'Default', 'Requesting agent', 'All agents', { name: 'Filter/Agent' }))
    },
    Audit: async (c) => {
      add(c, await field('Select', 'Default', 'Action type', 'All actions', { name: 'Filter/Action' }))
      add(c, await field('Select', 'Default', 'Actor', 'All actors', { name: 'Filter/Actor' }))
      add(c, await field('Date', 'Default', 'Date range', 'Dec 1 – Dec 9, 2026', { name: 'Filter/Date' }))
    },
  }
  for (const table of Object.keys(specs)) {
    const c = comp(`Table=${table}`, { gap: 12, p: [12, 16], w: 1152, cross: 'MAX', fill: 'Background/Paper' })
    sides(c, 'Divider', { b: 1 })
    await specs[table](c)
    for (const ch of c.children) if (ch.type === 'INSTANCE') ch.resize(table === 'Orders' && ch.name === 'Filter/Status' ? 180 : 240, ch.height)
    spacer(c)
    if (table === 'Refunds') {
      const note = frame('Limit', { gap: 6, cross: 'CENTER', p: [0, 0, 10, 0] })
      add(note, icon('info', 16, 'Info/Main'))
      add(note, await text('Agent refund limit: $200.00', 'Caption', 'Text/Secondary'))
      add(c, note)
    } else {
      const exp = await btn('Text', 'Medium', 'Export CSV', 'Export')
      add(c, exp)
    }
    TOOLBAR[table] = c
    comps.push(c)
  }
  return variantSet('DataGrid/Toolbar', comps, 1)
}

async function buildPagination(): Promise<ComponentNode> {
  const c = comp('DataGrid/Pagination', { gap: 24, p: [0, 16], w: 1152, h: 52, cross: 'CENTER', align: 'MAX', fill: 'Background/Paper' })
  add(c, await text('Rows per page:', 'Body2', 'Text/Secondary'))
  const per = frame('PerPage', { gap: 2, cross: 'CENTER' })
  add(per, await text('25', 'Body2'))
  add(per, icon('arrow_drop_down', 20))
  add(c, per)
  add(c, await text('1–12 of 128', 'Body2', 'Text/Primary', { name: 'Range' }))
  const nav = frame('Pager', { gap: 16, cross: 'CENTER' })
  add(nav, icon('chevron_left', 22, 'Text/Disabled'))
  add(nav, icon('chevron_right', 22, 'Text/Secondary'))
  add(c, nav)
  MISC.Pagination = c
  return c
}

// ---------- Cards, drawers, dialog ----------
async function buildCustomerCard(): Promise<ComponentNode> {
  const c = comp('MUI/Card/CustomerSummary', { gap: 12, p: 16, w: 472, cross: 'CENTER', radius: 8, stroke: 'Divider', fill: 'Background/Paper' })
  add(c, await avatar('Medium', 'SC'))
  const info = frame('Info', { dir: 'V', gap: 2 })
  add(c, info, { fillW: true })
  add(info, await text(FOCUS.order.customer, 'Body1Strong', 'Text/Primary', { name: 'Name' }))
  add(info, await text(FOCUS.email, 'Body2', 'Text/Secondary', { name: 'Email' }))
  add(info, await text(FOCUS.customerStats, 'Caption', 'Text/Secondary', { name: 'Stats' }))
  add(c, await btn('Text', 'Small', 'View profile'))
  MISC.CustomerCard = c
  return c
}

async function sectionTitle(parent: FrameNode | ComponentNode, title: string, right?: SceneNode): Promise<void> {
  const h = frame(`Section/${title}`, { gap: 8, cross: 'CENTER' })
  add(h, await text(title, 'H3'))
  spacer(h)
  if (right) add(h, right)
  add(parent, h, { fillW: true })
}

async function refundItem(id: string, amount: string, reason: string, status: RefundStatus, meta: string, highlight?: string): Promise<FrameNode> {
  const f = frame(`Refund/${id}`, { gap: 12, p: [10, 12], cross: 'CENTER', radius: 4, stroke: 'Divider', fill: highlight ?? 'Background/Paper' })
  const info = frame('Info', { dir: 'V', gap: 2 })
  add(f, info, { fillW: true })
  const top = frame('Top', { gap: 8, cross: 'CENTER' })
  add(top, await text(id, 'Mono', 'Text/Secondary'))
  add(top, await text(amount, 'MonoStrong'))
  add(info, top)
  add(info, await text(`${reason} · ${meta}`, 'Caption', 'Text/Secondary'))
  add(f, chip(status))
  return f
}

async function note(body: string, meta: string, isNew = false): Promise<FrameNode> {
  const f = frame('Note', { dir: 'V', gap: 4, p: [10, 12], radius: 4, fill: isNew ? 'Primary/Selected' : 'Background/Subtle' })
  await para(f, body, 'Body2')
  add(f, await text(meta, 'Caption', 'Text/Secondary'))
  return f
}

export async function closeButton(): Promise<FrameNode> {
  const b = frame('Close', { w: 36, h: 36, align: 'CENTER', cross: 'CENTER', radius: 999 })
  add(b, icon('close', 20))
  return b
}

export type DrawerState = 'Default' | 'Note Added' | 'Refund Approved' | 'Refund Pending'

async function buildOrderDrawer(state: DrawerState): Promise<ComponentNode> {
  const o = FOCUS.order
  const c = comp(`State=${state}`, { dir: 'V', w: 520, h: 900, fill: 'Background/Paper', clip: true })
  bindSize(c, 'width', 'Size/Drawer')
  sides(c, 'Divider', { l: 1 })
  await c.setEffectStyleIdAsync(E['2'].id)

  const head = frame('Header', { gap: 12, p: [16, 16, 16, 24], cross: 'CENTER' })
  sides(head, 'Divider', { b: 1 })
  const ht = frame('Title', { dir: 'V', gap: 6 })
  add(ht, await text(`Order ${o.id}`, 'H3'))
  const meta = frame('Meta', { gap: 8, cross: 'CENTER' })
  add(meta, chip(o.status))
  add(meta, await text(`Created ${o.created}`, 'Caption', 'Text/Secondary'))
  add(ht, meta)
  add(head, ht, { fillW: true })
  add(head, await closeButton())
  add(c, head, { fillW: true })

  const body = frame('Body', { dir: 'V', gap: 20, p: [20, 24] })
  add(c, body, { fillW: true })

  // Customer
  await sectionTitle(body, 'Customer')
  const card = MISC.CustomerCard.createInstance()
  add(body, card, { fillW: true })

  // Line items
  await sectionTitle(body, 'Line items')
  const table = frame('LineItems', { dir: 'V', radius: 8, stroke: 'Divider', clip: true })
  const th = frame('Head', { p: [0, 12], h: 32, cross: 'CENTER', fill: 'Background/Subtle' })
  sides(th, 'Divider', { b: 1 })
  add(th, await text('Item', 'TableHeader', 'Text/Secondary'), { fillW: true })
  add(th, await text('Qty', 'TableHeader', 'Text/Secondary', { w: 40, align: 'RIGHT' }))
  add(th, await text('Unit price', 'TableHeader', 'Text/Secondary', { w: 96, align: 'RIGHT' }))
  add(th, await text('Subtotal', 'TableHeader', 'Text/Secondary', { w: 96, align: 'RIGHT' }))
  add(table, th, { fillW: true })
  for (const li of FOCUS.lineItems) {
    const r = frame(`Item/${li.name}`, { p: [0, 12], h: 36, cross: 'CENTER' })
    sides(r, 'Divider', { b: 1 })
    add(r, await text(li.name, 'Body2'), { fillW: true })
    add(r, await text(li.qty, 'Mono', 'Text/Primary', { w: 40, align: 'RIGHT' }))
    add(r, await text(li.unit, 'Mono', 'Text/Primary', { w: 96, align: 'RIGHT' }))
    add(r, await text(li.subtotal, 'Mono', 'Text/Primary', { w: 96, align: 'RIGHT' }))
    add(table, r, { fillW: true })
  }
  const tot = frame('Total', { p: [0, 12], h: 40, cross: 'CENTER' })
  add(tot, await text('Order total', 'Body1Strong'), { fillW: true })
  add(tot, await text(o.total, 'MonoStrong', 'Text/Primary', { w: 120, align: 'RIGHT' }))
  add(table, tot, { fillW: true })
  add(body, table, { fillW: true })

  // Refunds
  await sectionTitle(body, 'Refunds', await btn('Outlined', 'Small', 'Issue Refund', 'IssueRefund'))
  const refunds = frame('RefundList', { dir: 'V', gap: 8 })
  if (state === 'Refund Approved') {
    const r = FOCUS.smallRefund
    add(refunds, await refundItem(r.id, r.amountFmt, r.reason, 'Approved', 'Maya Patel · Just now', 'Success/Bg'), { fillW: true })
  }
  if (state === 'Refund Pending') {
    const r = FOCUS.largeRefund
    add(refunds, await refundItem(r.id, r.amountFmt, r.reason, 'Pending Approval', 'Awaiting Supervisor', 'Warning/Bg'), { fillW: true })
  }
  const ex = FOCUS.existingRefund
  add(refunds, await refundItem(ex.id, ex.amount, ex.reason, ex.status, ex.meta), { fillW: true })
  add(body, refunds, { fillW: true })

  // Support notes
  await sectionTitle(body, 'Support notes')
  const addRow = frame('AddNoteRow', { gap: 8, cross: 'CENTER' })
  const input = await field('Text', 'Default', null, 'Add a note for the team…', { placeholder: true, name: 'NoteInput' })
  add(addRow, input, { fillW: true })
  add(addRow, await btn('Contained', 'Medium', 'Add Note', 'AddNote'))
  add(body, addRow, { fillW: true })
  const feed = frame('Feed', { dir: 'V', gap: 8 })
  if (state === 'Note Added') add(feed, await note(FOCUS.newNote.body, FOCUS.newNote.meta, true), { fillW: true })
  for (const n of FOCUS.notes) add(feed, await note(n.body, n.meta), { fillW: true })
  add(body, feed, { fillW: true })

  DRAWER[state] = c
  return c
}

export type DialogAmount = 'Within Limit' | 'Over Limit'

async function buildRefundDialog(amount: DialogAmount): Promise<ComponentNode> {
  const over = amount === 'Over Limit'
  const r = over ? FOCUS.largeRefund : FOCUS.smallRefund
  const c = comp(`Amount=${amount}`, { dir: 'V', w: 480, radius: 8, fill: 'Background/Paper' })
  bindSize(c, 'width', 'Size/Dialog')
  await c.setEffectStyleIdAsync(E['3'].id)

  const head = frame('Title', { gap: 12, p: [20, 16, 8, 24] })
  const ht = frame('Text', { dir: 'V', gap: 2 })
  add(ht, await text('Issue Refund', 'H3'))
  add(ht, await text(`${FOCUS.order.id} · ${FOCUS.order.customer} · Paid ${FOCUS.order.total}`, 'Body2', 'Text/Secondary'))
  add(head, ht, { fillW: true })
  add(head, await closeButton())
  add(c, head, { fillW: true })

  const body = frame('Content', { dir: 'V', gap: 16, p: [8, 24, 16, 24] })
  add(c, body, { fillW: true })
  if (over) {
    add(body, await alert('Warning', 'Supervisor approval required',
      'Agent refunds over $200.00 need Supervisor approval. This refund will be set to Pending Approval and added to the Refunds Queue.'), { fillW: true })
  }
  const amt = await field('Currency', over ? 'Warning' : 'Focused', 'Refund amount', r.amount, {
    name: 'Field/Amount', helper: over ? 'Over the $200.00 Agent limit by $45.00' : 'Agent limit: $200.00',
  })
  add(body, amt, { fillW: true })
  add(body, await field('Select', 'Default', 'Reason', r.reason, { name: 'Field/Reason' }), { fillW: true })
  add(body, await field('Multiline', 'Default', 'Internal note', r.note, { name: 'Field/Note' }), { fillW: true })
  if (!over) {
    const info = frame('Confirmation', { gap: 8 })
    add(info, icon('check_circle', 18, 'Success/Main'))
    await para(info, `Within your $200.00 limit. ${r.amountFmt} will be refunded to the original payment method immediately.`, 'Body2', 'Text/Secondary')
    add(body, info, { fillW: true })
  }

  const actions = frame('Actions', { gap: 8, p: [8, 24, 20, 24], align: 'MAX', cross: 'CENTER' })
  add(actions, await btn('Text', 'Medium', 'Cancel', 'Cancel'))
  add(actions, await btn('Contained', 'Medium', over ? 'Submit for Supervisor Approval' : 'Approve & Issue Refund', 'Primary'))
  add(c, actions, { fillW: true })

  DIALOG[amount] = c
  return c
}

async function buildCustomerDrawer(): Promise<ComponentNode> {
  const c = comp('MUI/Drawer/CustomerHistory', { dir: 'V', w: 520, h: 900, fill: 'Background/Paper', clip: true })
  bindSize(c, 'width', 'Size/Drawer')
  sides(c, 'Divider', { l: 1 })
  await c.setEffectStyleIdAsync(E['2'].id)
  const head = frame('Header', { gap: 12, p: [16, 16, 16, 24], cross: 'CENTER' })
  sides(head, 'Divider', { b: 1 })
  add(head, await avatar('Medium', 'SC'))
  const who = frame('Who', { dir: 'V', gap: 2 })
  add(who, await text('Sarah Chen', 'H3'))
  add(who, await text(FOCUS.email, 'Body2', 'Text/Secondary'))
  add(head, who, { fillW: true })
  add(head, await closeButton())
  add(c, head, { fillW: true })

  const body = frame('Body', { dir: 'V', gap: 20, p: [20, 24] })
  add(c, body, { fillW: true })
  const stats = frame('Stats', { gap: 12 })
  for (const [k, v] of [['Total orders', '7'], ['Lifetime value', '$1,842.60'], ['Avg. order', '$263.23']]) {
    const s = frame(`Stat/${k}`, { dir: 'V', gap: 4, p: 12, radius: 8, stroke: 'Divider' })
    add(s, await text(k, 'Caption', 'Text/Secondary'))
    add(s, await text(v, 'MonoStrong'))
    add(stats, s, { fillW: true })
  }
  add(body, stats, { fillW: true })

  await sectionTitle(body, 'Order history')
  const list = frame('History', { dir: 'V', radius: 8, stroke: 'Divider', clip: true })
  for (const h of CUSTOMER_HISTORY) {
    const r = frame(`History/${h.id}`, { gap: 12, p: [0, 12], h: 40, cross: 'CENTER' })
    sides(r, 'Divider', { b: 1 })
    add(r, await text(h.id, 'Mono', 'Text/Primary', { w: 92 }))
    add(r, await text(h.date, 'Body2', 'Text/Secondary'), { fillW: true })
    add(r, chip(h.status))
    add(r, await text(h.total, 'Mono', 'Text/Primary', { w: 80, align: 'RIGHT' }))
    add(list, r, { fillW: true })
  }
  add(body, list, { fillW: true })

  await sectionTitle(body, 'Support notes')
  for (const n of FOCUS.notes) add(body, await note(`${n.body} (ORD-10427)`, n.meta), { fillW: true })
  add(body, await btn('Outlined', 'Medium', 'Open in Orders', 'OpenOrders'))
  MISC.CustomerDrawer = c
  return c
}

// ---------- Build everything ----------
export async function buildComponents(page: PageNode): Promise<void> {
  cursorY = 0
  const head = frame('Header', { dir: 'V', gap: 8, w: 1200 })
  add(head, await text('OpsDesk — UI Components', 'H1'))
  await para(head, 'Master components mapped to Material UI. Auto Layout throughout, compact density (36px rows, 40px inputs). Use instances on screens; avoid detaching.', 'Body1', 'Text/Secondary')
  page.appendChild(head)
  cursorY = head.height + 80

  await put(await buildIcons(), 'Icons', 'Material Icons at 24px, used at 16–24px. Colour is set per instance.')
  await put(await buildButtons(), 'MUI/Button', 'Contained, Outlined and Text, plus Success (Approve) and Error Outlined (Reject). Medium 36px, Small 30px, 4px radius.')
  await put(await chipSet('MUI/Chip/OrderStatus', ORDER_CHIPS), 'MUI/Chip/OrderStatus', 'Pending · Processing · Shipped · Delivered · Cancelled.')
  await put(await chipSet('MUI/Chip/RefundStatus', REFUND_CHIPS), 'MUI/Chip/RefundStatus', 'Approved · Pending Approval · Rejected.')
  await put(await buildTextFields(), 'MUI/TextField/Small', 'Outlined, size="small" (40px, 14px text). Text, Currency ($ prefix, tabular), Select, Date, Search, Multiline × Default / Focused / Warning.')
  await put(await buildAlerts(), 'MUI/Alert', 'Standard severity alerts. Warning is used for the $200.00 Agent refund limit.')
  await put(await buildSnackbars(), 'MUI/Snackbar', 'Toast confirmations after refund actions.')
  await put(await buildAvatars(), 'MUI/Avatar', 'Initials avatars.')
  await put(await buildNavItems(), 'App/NavItem', 'Sidebar link, Default and Active.')
  await put(await buildSidebars(), 'App/Sidebar', 'Fixed 240px left navigation: Orders, Refunds Queue, Customers, Audit Log.')
  await put(await buildAppBars(), 'App/AppBar', '56px top bar with global search, role switcher (Agent / Supervisor) and the signed-in user.')
  await put(await buildHeaderCells(), 'DataGrid/HeaderCell', '40px header cell with sort icon (None / Desc), left or right aligned.')
  for (const t of ['Orders', 'Customers', 'Refunds', 'Audit']) await put(await buildHeader(t), `DataGrid/Header/${t}`, `Header row for the ${t} grid.`)
  await put(await buildRows('Orders'), 'DataGrid/Row/Orders', 'OrdersDataGrid row, 36px. Default changes to Hover on mouse-over in the prototype.')
  await put(await buildRows('Customers'), 'DataGrid/Row/Customers', '36px customer row; clicking opens the customer history drawer.')
  await put(await buildRows('Refunds'), 'DataGrid/Row/Refunds', 'Supervisor queue row. Pending rows carry a warning accent; Approved and ReadOnly (Agent view) variants.')
  await put(await buildRows('Audit'), 'DataGrid/Row/Audit', 'Read-only audit row; New highlights the latest recorded action.')
  await put(await buildToolbars(), 'DataGrid/Toolbar', 'Filter toolbar per grid: status dropdown, date range picker, search.')
  await put(await buildPagination(), 'DataGrid/Pagination', 'Pagination footer.')
  await put(await buildCustomerCard(), 'MUI/Card/CustomerSummary', 'Customer summary card used inside the order drawer.')
  const drawers: ComponentNode[] = []
  for (const s of ['Default', 'Note Added', 'Refund Approved', 'Refund Pending'] as DrawerState[]) drawers.push(await buildOrderDrawer(s))
  await put(variantSet('MUI/Drawer/OrderDetail', drawers, 4, 40), 'MUI/Drawer/OrderDetail', '520px right-side drawer: header, customer, line items, refunds and support notes. One variant per prototype state.')
  const dialogs: ComponentNode[] = []
  for (const a of ['Within Limit', 'Over Limit'] as DialogAmount[]) dialogs.push(await buildRefundDialog(a))
  await put(variantSet('MUI/Dialog/IssueRefund', dialogs, 2, 40), 'MUI/Dialog/IssueRefund', '480px dialog. Within Limit (≤ $200.00) issues immediately; Over Limit shows the Warning Alert and submits for Supervisor approval.')
  await put(await buildCustomerDrawer(), 'MUI/Drawer/CustomerHistory', 'Customer history and support notes, opened from the Customers grid.')
}
