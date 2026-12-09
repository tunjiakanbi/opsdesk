# OpsDesk prototype flows and data

## People
- **Maya Patel** — Agent
- **Daniel Brooks** — Supervisor

## Order used in every flow
`ORD-10427` · Sarah Chen · Processing · $312.40
Line items: Ergonomic Office Chair $189.00 · Monitor Arm, Dual $79.90 · USB-C Docking Station $43.50
Existing refund: `RF-3004` $12.00, Shipping delay credit, Approved

## Flows (page 04)
| Flow | Path |
|---|---|
| A — Inspect order & add note | A1 Orders → click ORD-10427 → A2 drawer slides in (Smart Animate 250ms ease-out) → Add Note → A3 note added |
| B — Standard refund (≤ $200.00) | B1 drawer → Issue Refund → B2 dialog, $79.90 → Approve & Issue Refund → B3 `RF-3017` Approved + success toast |
| C — High-value refund (> $200.00) | C1 drawer → Issue Refund → B2 → click amount field → C2 $245.00 with Warning Alert → Submit for Supervisor Approval → C3 `RF-3018` Pending Approval + info toast |
| D — Supervisor approval & audit | D1 Orders (Agent) → role switch → D2 Orders (Supervisor) → Refunds Queue → D3 → Approve `RF-3018` → D4 Approved + toast → Audit Log → D5 approval entry highlighted |

Supporting frames X1–X6 (Customers, customer history drawer, Agent view-only queue, Audit Log for each role) are linked from the sidebar so there are no dead ends.

## Refunds Queue (3 pending, all over $200.00)
| Refund | Order | Amount | Reason |
|---|---|---|---|
| RF-3018 | ORD-10427 | $245.00 | Item not as described |
| RF-3015 | ORD-10398 | $289.99 | Wrong item shipped |
| RF-3012 | ORD-10371 | $412.50 | Cancelled after shipment |

## Design decisions
- Roboto for UI text; Roboto Mono for IDs and currency so digits line up (tabular).
- Status chips are pills (per the component checklist); inputs, buttons and alerts use 4px radius, cards and dialogs 8px.
- Chip, alert and toast colour pairs are chosen to meet WCAG 2.2 AA contrast.
- Drawers and dialogs are drawn as full-frame states rather than Figma overlays so the drawer can slide in with Smart Animate.
