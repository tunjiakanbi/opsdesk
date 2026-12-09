// 03 Core Screens — 1440 × 900 desktop frames assembled from component instances.
import { frame, add, text, para, fill, canvas, setText } from './lib'
import {
  SIDEBAR, APPBAR, HEADER, TOOLBAR, DRAWER, DIALOG, MISC, Nav, DrawerState, DialogAmount, row, toast, alert, btn,
} from './components'
import { ORDERS, ORDERS_TOTAL_COUNT, CUSTOMERS, QUEUE, AUDIT, AUDIT_APPROVAL, FOCUS, AGENT_LIMIT } from './data'

export type Role = 'Agent' | 'Supervisor'

async function shell(name: string, role: Role, active: Nav, title: string, subtitle: string, actions?: SceneNode): Promise<{ screen: FrameNode; content: FrameNode }> {
  const screen = canvas(name, 1440, 900, 'Background/Default')
  const sb = SIDEBAR[active].createInstance()
  sb.name = 'Sidebar'
  screen.appendChild(sb)
  const bar = APPBAR[role].createInstance()
  bar.name = 'AppBar'
  screen.appendChild(bar)
  bar.x = 240
  const content = frame('Content', { dir: 'V', gap: 16, p: 24, w: 1200, h: 844 })
  screen.appendChild(content)
  content.x = 240; content.y = 56

  const head = frame('PageHeader', { gap: 16, cross: 'CENTER' })
  const t = frame('Titles', { dir: 'V', gap: 2 })
  add(t, await text(title, 'H1'))
  add(t, await text(subtitle, 'Body2', 'Text/Secondary'))
  add(head, t, { fillW: true })
  if (actions) add(head, actions)
  add(content, head, { fillW: true })
  return { screen, content }
}

function gridCard(content: FrameNode, table: string): FrameNode {
  const card = frame(`DataGrid/${table}`, { dir: 'V', radius: 8, stroke: 'Divider', fill: 'Background/Paper', clip: true })
  add(content, card, { fillW: true })
  const tb = TOOLBAR[table].createInstance()
  tb.name = 'Toolbar'
  add(card, tb, { fillW: true })
  const hd = HEADER[table].createInstance()
  hd.name = 'Header'
  add(card, hd, { fillW: true })
  return card
}

async function pagination(card: FrameNode, range: string): Promise<void> {
  const p = MISC.Pagination.createInstance()
  p.name = 'Pagination'
  await setText(p, 'Range', range)
  add(card, p, { fillW: true })
}

function scrim(screen: FrameNode, name: string, visible = true): RectangleNode {
  const r = figma.createRectangle()
  r.name = name
  r.resize(1440, 900)
  fill(r, 'Overlay/Scrim')
  r.visible = visible
  screen.appendChild(r)
  return r
}

async function addToast(screen: FrameNode, sev: 'Success' | 'Info', msg: string): Promise<void> {
  const t = await toast(sev, msg)
  screen.appendChild(t)
  t.x = 264
  t.y = 900 - 24 - t.height
}

export interface OrdersOpts {
  role?: Role
  filtered?: boolean
  drawer?: DrawerState
  drawerOffscreen?: boolean
  dialog?: DialogAmount
  toast?: { sev: 'Success' | 'Info'; msg: string }
}

export async function ordersScreen(name: string, o: OrdersOpts = {}): Promise<FrameNode> {
  const role = o.role ?? 'Agent'
  const list = o.filtered ? ORDERS.filter((x) => x.status === 'Pending') : ORDERS
  const { screen, content } = await shell(name, role, 'Orders', 'Orders',
    o.filtered ? `Showing ${list.length} pending orders` : `${ORDERS_TOTAL_COUNT} orders · last 30 days`)
  const card = gridCard(content, 'Orders')
  if (o.filtered) {
    const tb = card.findOne((n) => n.name === 'Toolbar') as InstanceNode
    const status = tb.findOne((n) => n.name === 'Filter/Status') as InstanceNode
    await setText(status, 'Value', 'Pending')
  }
  for (const ord of list) {
    const r = await row('Orders', 'Default', { id: ord.id, customer: ord.customer, status: ord.status, created: ord.created, total: ord.total })
    r.name = `Row/${ord.id}`
    add(card, r, { fillW: true })
  }
  await pagination(card, o.filtered ? `1–${list.length} of ${list.length}` : `1–${list.length} of ${ORDERS_TOTAL_COUNT}`)

  if (o.drawer || o.drawerOffscreen) {
    scrim(screen, 'Scrim', !o.drawerOffscreen)
    const d = DRAWER[o.drawer ?? 'Default'].createInstance()
    d.name = 'OrderDrawer'
    screen.appendChild(d)
    d.x = o.drawerOffscreen ? 1440 : 920
    d.y = 0
  }
  if (o.dialog) {
    scrim(screen, 'DialogScrim')
    const dlg = DIALOG[o.dialog].createInstance()
    dlg.name = 'RefundDialog'
    screen.appendChild(dlg)
    dlg.x = Math.round((1440 - dlg.width) / 2)
    dlg.y = Math.round((900 - dlg.height) / 2)
  }
  if (o.toast) await addToast(screen, o.toast.sev, o.toast.msg)
  return screen
}

export async function queueScreen(name: string, o: { role?: Role; approved?: boolean; toast?: { sev: 'Success' | 'Info'; msg: string } } = {}): Promise<FrameNode> {
  const role = o.role ?? 'Supervisor'
  const pending = o.approved ? QUEUE.length - 1 : QUEUE.length
  const { screen, content } = await shell(name, role, 'Refunds Queue', 'Refunds Queue',
    `${pending} refunds awaiting approval · Agent limit ${AGENT_LIMIT}`)
  if (role === 'Agent') {
    add(content, await alert('Info', 'View only', 'Only Supervisors can approve or reject refunds over the $200.00 Agent limit. Switch role in the top bar to review.'), { fillW: true })
  }
  const card = gridCard(content, 'Refunds')
  for (const [i, q] of QUEUE.entries()) {
    const state = role === 'Agent' ? 'ReadOnly' : o.approved && i === 0 ? 'Approved' : 'Pending'
    const r = await row('Refunds', state, {
      id: q.id, order: q.order, agent: q.agent, amount: q.amount, reason: q.reason, status: state === 'Approved' ? 'Approved' : 'Pending Approval',
    })
    r.name = `Row/${q.id}`
    add(card, r, { fillW: true })
  }
  await pagination(card, `1–${QUEUE.length} of ${QUEUE.length}`)
  const tip = frame('Note', { gap: 8, cross: 'CENTER' })
  await para(tip, 'Refunds over $200.00 requested by Agents are created with status PENDING_APPROVAL and appear here until a Supervisor approves or rejects them. Every decision is written to the Audit Log.', 'Caption', 'Text/Secondary')
  add(content, tip, { fillW: true })
  if (o.toast) await addToast(screen, o.toast.sev, o.toast.msg)
  return screen
}

export async function customersScreen(name: string, o: { role?: Role; selected?: boolean } = {}): Promise<FrameNode> {
  const { screen, content } = await shell(name, o.role ?? 'Agent', 'Customers', 'Customers', '342 customers · sorted by last order',
    await btn('Contained', 'Medium', 'Add customer'))
  const card = gridCard(content, 'Customers')
  for (const [i, c] of CUSTOMERS.entries()) {
    const r = await row('Customers', o.selected && i === 0 ? 'Selected' : 'Default', { name: c.name, email: c.email, orders: c.orders, ltv: c.ltv, last: c.last })
    r.name = `Row/${c.name}`
    add(card, r, { fillW: true })
  }
  await pagination(card, `1–${CUSTOMERS.length} of 342`)
  if (o.selected) {
    scrim(screen, 'Scrim')
    const d = MISC.CustomerDrawer.createInstance()
    d.name = 'CustomerDrawer'
    screen.appendChild(d)
    d.x = 920
  }
  return screen
}

export async function auditScreen(name: string, o: { role?: Role; withApproval?: boolean } = {}): Promise<FrameNode> {
  const { screen, content } = await shell(name, o.role ?? 'Agent', 'Audit Log', 'Audit Log', 'Read-only, newest first. Entries cannot be edited or deleted.')
  const card = gridCard(content, 'Audit')
  const entries = o.withApproval ? [AUDIT_APPROVAL, ...AUDIT] : AUDIT
  for (const [i, a] of entries.entries()) {
    const r = await row('Audit', o.withApproval && i === 0 ? 'New' : 'Default', {
      ts: a.ts, actor: a.actor, actorRole: a.role, action: a.action, target: a.target, details: a.details,
    })
    r.name = `Row/${a.ts}`
    add(card, r, { fillW: true })
  }
  await pagination(card, `1–${entries.length} of 1,284`)
  return screen
}

// ---------- Page 03 ----------
export async function buildCoreScreens(page: PageNode): Promise<void> {
  const frames: FrameNode[] = [
    await ordersScreen('01 Orders Dashboard — Default'),
    await ordersScreen('01b Orders Dashboard — Filtered (Pending)', { filtered: true }),
    await ordersScreen('02 Order Detail Drawer', { drawer: 'Default' }),
    await ordersScreen('03 Issue Refund — Agent ≤ $200.00', { drawer: 'Default', dialog: 'Within Limit' }),
    await ordersScreen('04 Issue Refund — Agent > $200.00', { drawer: 'Default', dialog: 'Over Limit' }),
    await queueScreen('05 Supervisor Refunds Queue'),
    await customersScreen('06 Customers Directory'),
    await customersScreen('06b Customers — Customer Selected', { selected: true }),
    await auditScreen('07 Audit Log'),
  ]
  const head = frame('Header', { dir: 'V', gap: 8, w: 1440 })
  add(head, await text('OpsDesk — Core Screens', 'H1'))
  await para(head, `Desktop 1440 × 900. Placeholder data: Agent ${'Maya Patel'}, Supervisor Daniel Brooks; ${FOCUS.order.id} (${FOCUS.order.customer}) is the order used in every flow.`, 'Body1', 'Text/Secondary')
  page.appendChild(head)
  frames.forEach((f, i) => {
    page.appendChild(f)
    f.x = (i % 3) * (1440 + 160)
    f.y = head.height + 120 + Math.floor(i / 3) * (900 + 200)
  })
}
