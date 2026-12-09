# OpsDesk

Internal operations and customer support dashboard for managing customers, orders, refunds, support notes and audit logs.

**Current phase:** Figma prototype only (no application code yet). Design system follows Material UI (MUI). Two roles are modelled: **Agent** and **Supervisor**.

## The core rule: $200.00 Agent refund limit
| Agent enters | What happens |
|---|---|
| ≤ $200.00 | Refund is issued immediately (**Approve & Issue Refund**) |
| > $200.00 | Warning alert, button becomes **Submit for Supervisor Approval**, refund is created as `PENDING_APPROVAL` and appears in the Supervisor Refunds Queue |

## Figma file: `OpsDesk — Prototype`
| Page | Contents |
|---|---|
| 01 Theme & Tokens | Variables (colour, semantic status, spacing 8px grid, sizes, radius, typography), text and elevation styles |
| 02 UI Components | MUI-aligned Auto Layout components: App Shell, Compact DataGrid, Status Chips, Small Form Controls, Alert, Snackbar, Drawers, Dialog |
| 03 Core Screens | 7 screens at 1440 × 900 (plus filtered / selected states) |
| 04 Interactive Prototype | Flows A–D wired with hotspots and transitions |

See [`docs/prototype-flows.md`](docs/prototype-flows.md) for flows and placeholder data, and [`docs/OpsDesk_Manual_Figma_Prototype_Plan.pdf`](docs/OpsDesk_Manual_Figma_Prototype_Plan.pdf) for the original plan.

## Repository layout
```
docs/            Plan, flow notes, exported screenshots (docs/screens/)
figma-plugin/    Local Figma plugin that generates the file from the plan
```

## Regenerating the Figma file
1. Open Figma Desktop and create a new design file named **OpsDesk — Prototype**.
2. Menu → Plugins → Development → **Import plugin from manifest…** → choose `figma-plugin/manifest.json`.
3. Run **Plugins → Development → OpsDesk Prototype Generator**. It rebuilds all four pages; re-running replaces them.

To change the generator: `cd figma-plugin && npm install && npm run build`.

## Roadmap
- [x] Figma prototype (this phase)
- [ ] Usability walkthrough with Agent and Supervisor flows
- [ ] Application code (MUI + DataGrid), built from this repo
