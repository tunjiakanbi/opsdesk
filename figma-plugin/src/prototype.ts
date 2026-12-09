// 04 Interactive Prototype — state frames, clickable hotspots and Flows A–D.
import { frame, add, text, para, SMART, DISSOLVE } from './lib'
import { ordersScreen, queueScreen, customersScreen, auditScreen } from './screens'
import { FOCUS } from './data'

function findIn(root: BaseNode & ChildrenMixin, name: string): SceneNode {
  const n = root.findOne((x) => x.name === name)
  if (!n) throw new Error(`Hotspot target "${name}" not found in ${root.name}`)
  return n
}

/** Transparent hotspot over a (possibly nested) layer, navigating to dest. */
async function link(screen: FrameNode, target: SceneNode, dest: FrameNode, t: Transition | null = DISSOLVE()): Promise<void> {
  const sb = screen.absoluteBoundingBox
  const nb = target.absoluteBoundingBox
  if (!sb || !nb) throw new Error(`No bounds for ${target.name}`)
  const h = figma.createFrame()
  h.name = `Hotspot → ${dest.name}`
  h.fills = []
  h.resize(Math.max(1, nb.width), Math.max(1, nb.height))
  screen.appendChild(h)
  h.x = nb.x - sb.x
  h.y = nb.y - sb.y
  await h.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: t, resetScrollPosition: true }] }])
}

async function linkName(screen: FrameNode, name: string, dest: FrameNode, t: Transition | null = DISSOLVE(), scope?: BaseNode & ChildrenMixin): Promise<void> {
  await link(screen, findIn(scope ?? screen, name), dest, t)
}

/** Reaction directly on a top-level layer (used for scrims behind drawers). */
async function onClick(node: SceneNode & ReactionMixin, dest: FrameNode, t: Transition | null): Promise<void> {
  await node.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: t, resetScrollPosition: true }] }])
}

const NAVS = ['Orders', 'Refunds Queue', 'Customers', 'Audit Log'] as const
type NavMap = Partial<Record<(typeof NAVS)[number], FrameNode>>

async function wireShell(screen: FrameNode, nav: NavMap, roleSwitch?: { to: 'Agent' | 'Supervisor'; dest: FrameNode }): Promise<void> {
  const sidebar = findIn(screen, 'Sidebar') as InstanceNode
  for (const n of NAVS) {
    const dest = nav[n]
    if (dest && dest !== screen) await linkName(screen, `Nav/${n}`, dest, DISSOLVE(150), sidebar)
  }
  if (roleSwitch) await linkName(screen, `Role/${roleSwitch.to}`, roleSwitch.dest, DISSOLVE(200), findIn(screen, 'AppBar') as InstanceNode)
}

export async function buildPrototype(page: PageNode): Promise<void> {
  const L = FOCUS.largeRefund, Sm = FOCUS.smallRefund

  // ---- Frames ----
  const A1 = await ordersScreen('A1 Orders — Agent', { drawerOffscreen: true })
  const A1F = await ordersScreen('A1f Orders — Agent · Filtered', { filtered: true })
  const A2 = await ordersScreen('A2 Order Detail — Drawer Open', { drawer: 'Default' })
  const A3 = await ordersScreen('A3 Order Detail — Note Added', { drawer: 'Note Added' })
  const B1 = await ordersScreen('B1 Order Detail — Drawer Open', { drawer: 'Default' })
  const B2 = await ordersScreen('B2 Issue Refund — ≤ $200.00', { drawer: 'Default', dialog: 'Within Limit' })
  const B3 = await ordersScreen('B3 Order Detail — Refund Approved', {
    drawer: 'Refund Approved', toast: { sev: 'Success', msg: `Refund ${Sm.id} for ${Sm.amountFmt} issued to ${FOCUS.order.customer}.` },
  })
  const C1 = await ordersScreen('C1 Order Detail — Drawer Open', { drawer: 'Default' })
  const C2 = await ordersScreen('C2 Issue Refund — > $200.00', { drawer: 'Default', dialog: 'Over Limit' })
  const C3 = await ordersScreen('C3 Order Detail — Pending Approval', {
    drawer: 'Refund Pending', toast: { sev: 'Info', msg: `Refund ${L.id} for ${L.amountFmt} sent for Supervisor approval.` },
  })
  const D1 = await ordersScreen('D1 Orders — Agent', { drawerOffscreen: true })
  const D2 = await ordersScreen('D2 Orders — Supervisor', { role: 'Supervisor' })
  const D3 = await queueScreen('D3 Refunds Queue — Supervisor')
  const D4 = await queueScreen('D4 Refunds Queue — Refund Approved', { approved: true, toast: { sev: 'Success', msg: `Refund ${L.id} approved. The customer will be notified.` } })
  const D5 = await auditScreen('D5 Audit Log — Approval Recorded', { role: 'Supervisor', withApproval: true })
  const X1 = await customersScreen('X1 Customers — Agent')
  const X2 = await customersScreen('X2 Customers — Customer Selected', { selected: true })
  const X3 = await queueScreen('X3 Refunds Queue — Agent (view only)', { role: 'Agent' })
  const X4 = await auditScreen('X4 Audit Log — Agent')
  const X5 = await customersScreen('X5 Customers — Supervisor', { role: 'Supervisor' })
  const X6 = await auditScreen('X6 Audit Log — Supervisor')

  // ---- Layout: one row per flow ----
  const rows: [string, string, FrameNode[]][] = [
    ['Flow A — Inspect Order & Add Support Note', 'Click the ORD-10427 row → drawer slides in from the right (250ms ease-out) → Add Note → new note appears. Status filter toggles the filtered state.', [A1, A2, A3, A1F]],
    ['Flow B — Agent Standard Refund (≤ $200.00)', 'Issue Refund → dialog with $79.90 → Approve & Issue Refund → drawer shows APPROVED refund + success toast.', [B1, B2, B3]],
    ['Flow C — Agent High-Value Refund (> $200.00)', 'Issue Refund → click the amount field to switch to $245.00 → Warning Alert, button becomes Submit for Supervisor Approval → PENDING_APPROVAL chip + toast.', [C1, B2, C2, C3]],
    ['Flow D — Supervisor Approval & Audit Trail', 'Switch role to Supervisor in the App Bar → Refunds Queue → Approve RF-3018 → status APPROVED → Audit Log shows the recorded approval.', [D1, D2, D3, D4, D5]],
    ['Supporting screens', 'Reached from the sidebar in any flow, so there are no dead ends.', [X1, X2, X3, X4, X5, X6]],
  ]
  let y = 0
  const head = frame('Header', { dir: 'V', gap: 8, w: 1440 })
  add(head, await text('OpsDesk — Interactive Prototype', 'H1'))
  await para(head, 'Present any flow from the Flows panel at 1440 × 900. Hotspots are transparent layers named "Hotspot → …". B2 is shared by Flows B and C.', 'Body1', 'Text/Secondary')
  page.appendChild(head)
  y = head.height + 120
  const placed = new Set<FrameNode>()
  for (const [title, desc, frames] of rows) {
    const label = frame(`Label/${title}`, { dir: 'V', gap: 4, w: 1440 })
    add(label, await text(title, 'H2'))
    await para(label, desc, 'Body1', 'Text/Secondary')
    page.appendChild(label)
    label.y = y
    y += label.height + 32
    let x = 0
    for (const f of frames) {
      if (placed.has(f)) { x += 1440 + 120; continue }
      page.appendChild(f)
      f.x = x; f.y = y
      placed.add(f)
      x += 1440 + 120
    }
    y += 900 + 200
  }

  // ---- Wiring ----
  const agentNav: NavMap = { Orders: A1, 'Refunds Queue': X3, Customers: X1, 'Audit Log': X4 }
  const supNav: NavMap = { Orders: D2, 'Refunds Queue': D3, Customers: X5, 'Audit Log': X6 }
  const slideIn = SMART(250, 'EASE_OUT')
  const slideOut = SMART(200, 'EASE_IN')

  // Agent list screens
  for (const s of [A1, A1F, D1, X1, X3, X4]) await wireShell(s, agentNav, { to: 'Supervisor', dest: D2 })
  // Supervisor list screens
  for (const s of [D2, D3, X5, X6]) await wireShell(s, supNav, { to: 'Agent', dest: A1 })
  await wireShell(D4, { ...supNav, 'Refunds Queue': undefined, 'Audit Log': D5 }, { to: 'Agent', dest: A1 })
  await wireShell(D5, { ...supNav, 'Refunds Queue': D4, 'Audit Log': undefined }, { to: 'Agent', dest: A1 })

  // Orders grid → drawer
  for (const s of [A1, D1]) {
    const r = findIn(s, `Row/${FOCUS.order.id}`) as InstanceNode
    await link(s, r, A2, slideIn)
    await linkName(s, 'Filter/Status', A1F, DISSOLVE(150))
  }
  await linkName(A1F, 'Filter/Status', A1, DISSOLVE(150))

  // Drawer frames
  const drawerOf = (s: FrameNode) => findIn(s, 'OrderDrawer') as InstanceNode
  const wireDrawer = async (s: FrameNode, closeTo: FrameNode, issueTo?: FrameNode, noteTo?: FrameNode) => {
    const d = drawerOf(s)
    await linkName(s, 'Close', closeTo, slideOut, d)
    await onClick(findIn(s, 'Scrim') as RectangleNode, closeTo, slideOut)
    if (issueTo) await linkName(s, 'IssueRefund', issueTo, DISSOLVE(200), d)
    if (noteTo) await linkName(s, 'AddNote', noteTo, DISSOLVE(200), d)
  }
  await wireDrawer(A2, A1, B2, A3)
  await wireDrawer(A3, A1, B2)
  await wireDrawer(B1, A1, B2, A3)
  await wireDrawer(C1, A1, B2, A3)
  await wireDrawer(B3, A1)
  await wireDrawer(C3, D1)

  // Dialog frames
  const wireDialog = async (s: FrameNode, cancelTo: FrameNode, primaryTo: FrameNode, amountTo: FrameNode) => {
    const dlg = findIn(s, 'RefundDialog') as InstanceNode
    await linkName(s, 'Cancel', cancelTo, DISSOLVE(150), dlg)
    await linkName(s, 'Close', cancelTo, DISSOLVE(150), dlg)
    await onClick(findIn(s, 'DialogScrim') as RectangleNode, cancelTo, DISSOLVE(150))
    await linkName(s, 'Primary', primaryTo, DISSOLVE(250), dlg)
    await linkName(s, 'Field/Amount', amountTo, SMART(200), dlg)
  }
  await wireDialog(B2, B1, B3, C2)
  await wireDialog(C2, C1, C3, B2)

  // Supervisor queue → approve
  await linkName(D3, 'Approve', D4, SMART(250), findIn(D3, 'Row/RF-3018') as InstanceNode)

  // Customers → history drawer
  await link(X1, findIn(X1, 'Row/Sarah Chen'), X2, slideIn)
  await linkName(X2, 'Close', X1, slideOut, findIn(X2, 'CustomerDrawer') as InstanceNode)
  await onClick(findIn(X2, 'Scrim') as RectangleNode, X1, slideOut)
  await linkName(X2, 'OpenOrders', A1, DISSOLVE(200), findIn(X2, 'CustomerDrawer') as InstanceNode)

  // ---- Flows ----
  page.flowStartingPoints = [
    { nodeId: A1.id, name: 'Flow A — Inspect Order & Add Support Note' },
    { nodeId: B1.id, name: 'Flow B — Agent Standard Refund (≤ $200.00)' },
    { nodeId: C1.id, name: 'Flow C — Agent High-Value Refund (> $200.00)' },
    { nodeId: D1.id, name: 'Flow D — Supervisor Approval & Audit Trail' },
  ]
}
