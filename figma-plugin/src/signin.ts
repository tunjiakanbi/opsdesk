// "Add sign-in screens": adds the sign-in screens and the user menu to an OpsDesk file that the full
// generator has already built. It reuses the file's variables, text styles and components, and leaves
// every existing screen and connection in place (it only adds one hotspot to A1's user badge).
import { V, S, E, C, frame, add, text, para, fill, stroke, canvas, spacer, SMART, DISSOLVE } from './lib'
import { TYPE } from './tokens'

const PROTO = '04 Interactive Prototype'
const CORE = '03 Core Screens'
const NEW_ROW = 'Flow 0 — Sign In & Sign Out'
const DEMO_PASSWORD = 'opsdesk-demo'
const ACCOUNTS = [
  { key: 'Agent', name: 'Maya Patel', initials: 'MP', email: 'maya.patel@opsdesk.dev', blurb: 'Agent · issues refunds up to $200.00' },
  { key: 'Supervisor', name: 'Daniel Brooks', initials: 'DB', email: 'daniel.brooks@opsdesk.dev', blurb: 'Supervisor · approves the refund queue' },
] as const

const PATHS: Record<string, string> = {
  visibility: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5M12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5m0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3',
  logout: 'm17 7-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4z',
  swap: 'M6.99 11 3 15l3.99 4v-3H14v-2H6.99zM21 9l-3.99-4v3H10v2h7.01v3z',
  check: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  shield: 'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11z',
}

// ---------- Hydrate lib maps from the existing file ----------
async function hydrate(): Promise<void> {
  for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v
  const styles = await figma.getLocalTextStylesAsync()
  for (const t of TYPE) {
    const s = styles.find((x) => x.name === t.name)
    if (!s) throw new Error(`Text style ${t.name} not found. Run "Build full prototype" first.`)
    S[t.key] = s
  }
  for (const e of await figma.getLocalEffectStylesAsync()) {
    if (e.name.startsWith('Elevation/')) E[e.name.split(' ')[0].replace('Elevation/', '')] = e
  }
  for (const n of figma.root.findAllWithCriteria({ types: ['COMPONENT'] })) if (n.name.startsWith('Icon/')) C[n.name] = n
  if (!V['Primary/Main']) throw new Error('OpsDesk variables not found. Run "Build full prototype" first.')
}

function variant(setName: string, variantName: string): ComponentNode {
  const set = figma.root.findOne((n) => n.type === 'COMPONENT_SET' && n.name === setName) as ComponentSetNode | null
  const c = set?.children.find((n) => n.name === variantName) as ComponentNode | undefined
  if (!c) throw new Error(`Component ${setName} / ${variantName} not found`)
  return c
}

async function instText(c: ComponentNode, name: string, values: Record<string, string>): Promise<InstanceNode> {
  const i = c.createInstance()
  i.name = name
  for (const [layer, value] of Object.entries(values)) {
    const t = i.findOne((n) => n.name === layer && n.type === 'TEXT') as TextNode | null
    if (t) t.characters = value
  }
  return i
}

function glyph(name: string, size: number, color: string): FrameNode {
  const svg = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="${PATHS[name]}" fill="#000"/></svg>`)
  svg.name = `Icon/${name}`
  svg.fills = []
  for (const v of svg.findAll((x) => x.type === 'VECTOR')) fill(v as VectorNode, color)
  if (size !== 24) svg.rescale(size / 24)
  return svg
}

function libIcon(name: string, size: number, color: string): InstanceNode {
  const i = C[`Icon/${name}`].createInstance()
  i.name = `Icon/${name}`
  if (size !== 24) i.rescale(size / 24)
  for (const v of i.findAll((x) => x.type === 'VECTOR' || x.type === 'BOOLEAN_OPERATION')) fill(v as VectorNode, color)
  return i
}

/** The OpsDesk mark: stacked layers on a rounded tile (matches the app's sidebar logo). */
function logo(size: number, tile: string, mark: string): FrameNode {
  const f = frame('Logo', { w: size, h: size, align: 'CENTER', cross: 'CENTER', fill: tile })
  f.cornerRadius = size / 4
  const svg = figma.createNodeFromSvg(
    `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>`,
  )
  svg.name = 'Mark'
  svg.fills = []
  for (const v of svg.findAll((x) => x.type === 'VECTOR')) {
    const vec = v as VectorNode
    vec.strokes = [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', V[mark])]
  }
  svg.rescale((size * 0.56) / 24)
  add(f, svg)
  return f
}

async function inputBox(label: string, value: string, o: { name: string; error?: string; trailing?: SceneNode; secret?: boolean; focused?: boolean }): Promise<FrameNode> {
  const f = frame(o.name, { dir: 'V', gap: 6 })
  add(f, await text(label, 'Body1Strong', o.error ? 'Error/Main' : 'Text/Primary', { name: 'Label' }))
  const box = frame('Box', { gap: 8, p: [0, 14], h: 44, cross: 'CENTER', radius: 8, fill: 'Background/Paper' })
  if (o.error) stroke(box, 'Error/Main', 2)
  else if (o.focused) stroke(box, 'Primary/Main', 2)
  else stroke(box, 'Border/Input')
  const v = await text(value, 'Body1', 'Text/Primary', { name: 'Value' })
  if (o.secret) v.letterSpacing = { unit: 'PIXELS', value: 2 }
  add(box, v, { fillW: true })
  if (o.trailing) add(box, o.trailing)
  add(f, box, { fillW: true })
  if (o.error) {
    const h = frame('Helper', { gap: 6, cross: 'CENTER' })
    add(h, libIcon('error', 16, 'Error/Main'))
    add(h, await text(o.error, 'Caption', 'Error/Main', { name: 'HelperText' }))
    add(f, h)
  }
  return f
}

async function accountCard(a: (typeof ACCOUNTS)[number]): Promise<FrameNode> {
  const card = frame(`Account/${a.key}`, { gap: 14, p: [14, 16], cross: 'CENTER', radius: 12, stroke: 'Divider', fill: 'Background/Paper' })
  add(card, await instText(variant('MUI/Avatar', 'Size=Medium'), 'Avatar', { Initials: a.initials }))
  const who = frame('Who', { dir: 'V', gap: 2 })
  add(who, await text(a.name, 'Body1Strong'))
  add(who, await text(a.blurb, 'Caption', 'Text/Secondary'))
  add(card, who, { fillW: true })
  add(card, libIcon('chevron_right', 20, 'Text/Secondary'))
  return card
}

async function signInScreen(name: string, error: boolean): Promise<FrameNode> {
  const screen = canvas(name, 1440, 900, 'Background/Paper')

  // Brand panel
  const brand = frame('BrandPanel', { dir: 'V', gap: 24, p: 64, w: 600, h: 900, fill: 'Primary/Main' })
  screen.appendChild(brand)
  const head = frame('Brand', { gap: 12, cross: 'CENTER' })
  add(head, logo(40, 'Background/Paper', 'Primary/Main'))
  const names = frame('Names', { dir: 'V' })
  add(names, await text('OpsDesk', 'H3', 'Text/Inverse'))
  add(names, await text('Order & Refund Ops', 'Caption', 'Text/Inverse'))
  add(head, names)
  add(brand, head)
  spacer(brand)
  const pitch = frame('Pitch', { dir: 'V', gap: 16 })
  const h = await text('Orders, refunds and approvals in one place.', 'H1', 'Text/Inverse', { name: 'Headline' })
  h.fontSize = 36; h.lineHeight = { unit: 'PIXELS', value: 44 }
  add(pitch, h, { fillW: true })
  h.textAutoResize = 'HEIGHT'
  await para(pitch, 'Agents resolve customer issues fast, Supervisors approve anything over $200.00, and every action lands in the audit log.', 'Body1', 'Text/Inverse', 'Lede')
  add(brand, pitch, { fillW: true })
  const points = frame('Points', { dir: 'V', gap: 12 })
  for (const p of ['Search and filter every order', 'Refund limit enforced in the UI and on the server', 'Read-only audit trail of who did what']) {
    const r = frame('Point', { gap: 10, cross: 'CENTER' })
    add(r, glyph('check', 20, 'Text/Inverse'))
    add(r, await text(p, 'Body1', 'Text/Inverse'))
    add(points, r)
  }
  add(brand, points)
  spacer(brand)
  add(brand, await text('Demo environment · sample data only', 'Caption', 'Text/Inverse', { name: 'Footnote' }))

  // Form panel
  const panel = frame('FormPanel', { dir: 'V', align: 'CENTER', cross: 'CENTER', w: 840, h: 900 })
  screen.appendChild(panel)
  panel.x = 600
  const form = frame('SignInForm', { dir: 'V', gap: 24, w: 400 })
  add(panel, form)
  const titles = frame('Titles', { dir: 'V', gap: 6 })
  const title = await text('Sign in', 'H1')
  title.fontSize = 28; title.lineHeight = { unit: 'PIXELS', value: 36 }
  add(titles, title)
  await para(titles, 'Choose a demo account to explore OpsDesk. No password needed.', 'Body1', 'Text/Secondary', 'Subtitle')
  add(form, titles, { fillW: true })

  const accounts = frame('Accounts', { dir: 'V', gap: 12 })
  for (const a of ACCOUNTS) add(accounts, await accountCard(a), { fillW: true })
  add(form, accounts, { fillW: true })

  const or = frame('Divider', { gap: 12, cross: 'CENTER' })
  const line = () => { const r = figma.createRectangle(); r.name = 'Line'; r.resize(10, 1); fill(r, 'Divider'); return r }
  add(or, line(), { fillW: true })
  add(or, await text('or sign in with email', 'Caption', 'Text/Secondary'))
  add(or, line(), { fillW: true })
  add(form, or, { fillW: true })

  const fields = frame('EmailForm', { dir: 'V', gap: 16 })
  if (error) {
    const al = await instText(variant('MUI/Alert', 'Severity=Error'), 'Alert/Error', {
      Title: 'Email or password is incorrect',
      Message: `Check the spelling, or use a demo account above. The demo password is ${DEMO_PASSWORD}.`,
    })
    add(fields, al, { fillW: true })
  }
  add(fields, await inputBox('Email', ACCOUNTS[0].email, { name: 'Field/Email' }), { fillW: true })
  add(fields, await inputBox('Password', '••••••••', {
    name: 'Field/Password', secret: true, focused: !error, error: error ? 'That password doesn’t match this account.' : undefined,
    trailing: glyph('visibility', 20, 'Text/Secondary'),
  }), { fillW: true })
  const submit = await instText(variant('MUI/Button', 'Type=Contained, Size=Medium'), 'SignIn', { Label: 'Sign in' })
  add(fields, submit, { fillW: true })
  submit.resize(submit.width, 44)
  submit.cornerRadius = 8
  add(form, fields, { fillW: true })

  const hint = frame('DemoHint', { gap: 10, p: [12, 14], radius: 8, fill: 'Background/Default', cross: 'CENTER' })
  add(hint, libIcon('info', 18, 'Info/Main'))
  await para(hint, `Demo accounts: ${ACCOUNTS[0].email} or ${ACCOUNTS[1].email} · password ${DEMO_PASSWORD}`, 'Caption', 'Text/Secondary', 'HintText')
  add(form, hint, { fillW: true })
  return screen
}

async function userMenuScreen(a1: FrameNode): Promise<FrameNode> {
  const s = a1.clone()
  s.name = 'U1 Orders — User Menu Open'
  // The clone carries A1's hotspots; the menu frame only needs its own, so drop them.
  for (const h of s.findAll((n) => n.name.startsWith('Hotspot →'))) h.remove()
  const catcher = figma.createFrame()
  catcher.name = 'ClickAway'
  catcher.fills = []
  catcher.resize(1440, 900)
  s.appendChild(catcher)

  const menu = frame('UserMenu', { dir: 'V', w: 300, radius: 12, stroke: 'Divider', fill: 'Background/Paper' })
  if (E['3']) await menu.setEffectStyleIdAsync(E['3'].id)
  const head = frame('Header', { gap: 12, p: 16, cross: 'CENTER' })
  add(head, await instText(variant('MUI/Avatar', 'Size=Medium'), 'Avatar', { Initials: 'MP' }))
  const who = frame('Who', { dir: 'V', gap: 2 })
  add(who, await text('Maya Patel', 'Body1Strong'))
  add(who, await text(ACCOUNTS[0].email, 'Caption', 'Text/Secondary'))
  add(head, who, { fillW: true })
  add(menu, head, { fillW: true })
  const perm = frame('Permissions', { gap: 8, p: [10, 16], cross: 'CENTER', fill: 'Background/Default' })
  add(perm, glyph('shield', 16, 'Text/Secondary'))
  add(perm, await text('Agent · refunds up to $200.00', 'Caption', 'Text/Secondary'))
  add(menu, perm, { fillW: true })
  const items = frame('Items', { dir: 'V', p: [6, 0] })
  for (const [nm, ic, label] of [['Menu/Switch', 'swap', 'Switch to Daniel Brooks (Supervisor)'], ['Menu/SignOut', 'logout', 'Sign out']] as const) {
    const it = frame(nm, { gap: 12, p: [0, 16], h: 40, cross: 'CENTER' })
    add(it, glyph(ic, 20, 'Text/Secondary'))
    add(it, await text(label, 'Body1'))
    add(items, it, { fillW: true })
  }
  add(menu, items, { fillW: true })
  s.appendChild(menu)
  menu.x = 1440 - 24 - 300
  menu.y = 60
  return s
}

async function hotspot(screen: FrameNode, target: SceneNode, dest: FrameNode, t: Transition | null = DISSOLVE()): Promise<void> {
  const sb = screen.absoluteBoundingBox!, nb = target.absoluteBoundingBox!
  const h = figma.createFrame()
  h.name = `Hotspot → ${dest.name}`
  h.fills = []
  h.resize(Math.max(1, nb.width), Math.max(1, nb.height))
  screen.appendChild(h)
  h.x = nb.x - sb.x; h.y = nb.y - sb.y
  await h.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: t, resetScrollPosition: true }] }])
}
const byName = (root: BaseNode & ChildrenMixin, name: string): SceneNode => {
  const n = root.findOne((x) => x.name === name)
  if (!n) throw new Error(`"${name}" not found in ${root.name}`)
  return n
}

export async function addSignInScreens(): Promise<void> {
  await figma.loadAllPagesAsync()
  await hydrate()
  const proto = figma.root.children.find((p) => p.name === PROTO)
  const core = figma.root.children.find((p) => p.name === CORE)
  if (!proto || !core) throw new Error(`Pages "${CORE}" and "${PROTO}" not found. Run "Build full prototype" first.`)
  const A1 = proto.findChild((n) => n.name === 'A1 Orders — Agent') as FrameNode | null
  const D2 = proto.findChild((n) => n.name === 'D2 Orders — Supervisor') as FrameNode | null
  if (!A1 || !D2) throw new Error('Screens A1 and D2 not found on the prototype page.')

  // Re-running replaces what this command added before.
  const mine = (n: SceneNode) => /^(S[12] Sign In|U1 Orders — User Menu Open|Label\/Flow 0|Label\/Sign-in screens)/.test(n.name)
  for (const p of [proto, core]) for (const n of [...p.children]) if (mine(n)) n.remove()
  const appBar = byName(A1, 'AppBar') as InstanceNode
  for (const n of A1.children.filter((n) => n.name === 'Hotspot → U1 Orders — User Menu Open')) n.remove()

  await figma.setCurrentPageAsync(proto)
  const S1 = await signInScreen('S1 Sign In', false)
  const S2 = await signInScreen('S2 Sign In — Error', true)
  const U1 = await userMenuScreen(A1)

  // Core Screens: static copies under the existing screens
  const coreBottom = Math.max(...core.children.map((n) => n.y + n.height)) + 200
  const coreLabel = frame('Label/Sign-in screens', { dir: 'V', gap: 4, w: 1440 })
  add(coreLabel, await text('Sign In', 'H2'))
  await para(coreLabel, 'Demo sign-in: one click on an account, or email and password. Error state shown on the right.', 'Body1', 'Text/Secondary')
  core.appendChild(coreLabel)
  coreLabel.y = coreBottom
  const c1 = S1.clone(), c2 = S2.clone()
  core.appendChild(c1); core.appendChild(c2)
  c1.y = c2.y = coreBottom + coreLabel.height + 32
  c2.x = 1440 + 120

  // Prototype: a new row at the bottom
  const bottom = Math.max(...proto.children.map((n) => n.y + n.height)) + 200
  const label = frame(`Label/${NEW_ROW}`, { dir: 'V', gap: 4, w: 1440 })
  add(label, await text(NEW_ROW, 'H2'))
  await para(label, 'Sign in as Maya (Agent) or Daniel (Supervisor), or with email and password. On Orders, the avatar opens the user menu: switch user or sign out.', 'Body1', 'Text/Secondary')
  proto.appendChild(label)
  label.y = bottom
  const y = bottom + label.height + 32
  ;[S1, S2, U1].forEach((f, i) => { proto.appendChild(f); f.x = i * (1440 + 120); f.y = y })

  // Wiring
  for (const s of [S1, S2]) {
    await hotspot(s, byName(s, 'Account/Agent'), A1)
    await hotspot(s, byName(s, 'Account/Supervisor'), D2)
  }
  await hotspot(S1, byName(S1, 'SignIn'), A1)
  await hotspot(S2, byName(S2, 'SignIn'), A1)
  await hotspot(A1, byName(appBar, 'UserBadge'), U1, DISSOLVE(150))
  await hotspot(U1, byName(U1, 'ClickAway'), A1, DISSOLVE(150))
  await hotspot(U1, byName(U1, 'Menu/Switch'), D2)
  await hotspot(U1, byName(U1, 'Menu/SignOut'), S1, SMART(250))

  // Cloning A1 also clones its "Flow A" starting point onto U1: keep only flows that start on other frames.
  const mineIds = new Set([S1.id, S2.id, U1.id])
  const flows = proto.flowStartingPoints.filter((f) => !mineIds.has(f.nodeId) && !f.name.startsWith('Flow 0'))
  proto.flowStartingPoints = [{ nodeId: S1.id, name: NEW_ROW }, ...flows]
  figma.viewport.scrollAndZoomIntoView([label, S1, S2, U1])
}
