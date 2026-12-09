// OpsDesk — shared placeholder data. Every screen reads from here so IDs, names
// and amounts stay consistent across the prototype.

export const USERS = {
  agent: { name: 'Maya Patel', role: 'Agent', initials: 'MP' },
  supervisor: { name: 'Daniel Brooks', role: 'Supervisor', initials: 'DB' },
}

export const AGENT_LIMIT = '$200.00'

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
export type RefundStatus = 'Approved' | 'Pending Approval' | 'Rejected'

export interface Order {
  id: string
  customer: string
  status: OrderStatus
  created: string
  total: string
}

export const ORDERS: Order[] = [
  { id: 'ORD-10427', customer: 'Sarah Chen', status: 'Processing', created: 'Dec 8, 2026, 9:42 AM', total: '$312.40' },
  { id: 'ORD-10426', customer: 'Marcus Johnson', status: 'Pending', created: 'Dec 8, 2026, 9:15 AM', total: '$84.99' },
  { id: 'ORD-10425', customer: 'Priya Raman', status: 'Shipped', created: 'Dec 8, 2026, 8:03 AM', total: '$1,249.00' },
  { id: 'ORD-10424', customer: 'Diego Alvarez', status: 'Delivered', created: 'Dec 7, 2026, 6:51 PM', total: '$56.25' },
  { id: 'ORD-10423', customer: 'Emily Novak', status: 'Pending', created: 'Dec 7, 2026, 4:20 PM', total: '$432.10' },
  { id: 'ORD-10422', customer: 'Kwame Mensah', status: 'Cancelled', created: 'Dec 7, 2026, 2:38 PM', total: '$78.00' },
  { id: 'ORD-10421', customer: 'Hannah Schultz', status: 'Processing', created: 'Dec 7, 2026, 11:09 AM', total: '$219.75' },
  { id: 'ORD-10420', customer: 'Tomás Ortega', status: 'Shipped', created: 'Dec 6, 2026, 5:47 PM', total: '$645.30' },
  { id: 'ORD-10419', customer: 'Aisha Bello', status: 'Delivered', created: 'Dec 6, 2026, 1:12 PM', total: '$27.40' },
  { id: 'ORD-10418', customer: "Liam O'Connor", status: 'Pending', created: 'Dec 6, 2026, 10:30 AM', total: '$158.60' },
  { id: 'ORD-10417', customer: 'Sarah Chen', status: 'Delivered', created: 'Dec 5, 2026, 3:55 PM', total: '$96.00' },
  { id: 'ORD-10416', customer: 'Marcus Johnson', status: 'Pending', created: 'Dec 5, 2026, 9:01 AM', total: '$310.00' },
]
export const ORDERS_TOTAL_COUNT = 128

export const CUSTOMERS = [
  { name: 'Sarah Chen', email: 'sarah.chen@northwind.io', orders: '7', ltv: '$1,842.60', last: 'Dec 8, 2026' },
  { name: 'Marcus Johnson', email: 'marcus.j@brightline.co', orders: '12', ltv: '$2,310.45', last: 'Dec 8, 2026' },
  { name: 'Priya Raman', email: 'priya.raman@lumen.dev', orders: '4', ltv: '$3,980.00', last: 'Dec 8, 2026' },
  { name: 'Diego Alvarez', email: 'dalvarez@harborgoods.com', orders: '9', ltv: '$764.15', last: 'Dec 7, 2026' },
  { name: 'Emily Novak', email: 'emily.novak@fernway.org', orders: '3', ltv: '$1,105.30', last: 'Dec 7, 2026' },
  { name: 'Kwame Mensah', email: 'kwame@mensahstudio.com', orders: '6', ltv: '$498.90', last: 'Dec 7, 2026' },
  { name: 'Hannah Schultz', email: 'h.schultz@alpinecraft.de', orders: '2', ltv: '$339.75', last: 'Dec 7, 2026' },
  { name: 'Tomás Ortega', email: 'tomas.ortega@solmail.mx', orders: '5', ltv: '$1,927.80', last: 'Dec 6, 2026' },
  { name: 'Aisha Bello', email: 'aisha.bello@kanoworks.ng', orders: '11', ltv: '$612.40', last: 'Dec 6, 2026' },
  { name: "Liam O'Connor", email: 'liam.oconnor@cliffside.ie', orders: '1', ltv: '$158.60', last: 'Dec 6, 2026' },
]

// Order used in every flow
export const FOCUS = {
  order: ORDERS[0],
  email: 'sarah.chen@northwind.io',
  customerStats: '7 orders · Lifetime value $1,842.60',
  lineItems: [
    { name: 'Ergonomic Office Chair', qty: '1', unit: '$189.00', subtotal: '$189.00' },
    { name: 'Monitor Arm, Dual', qty: '1', unit: '$79.90', subtotal: '$79.90' },
    { name: 'USB-C Docking Station', qty: '1', unit: '$43.50', subtotal: '$43.50' },
  ],
  existingRefund: { id: 'RF-3004', amount: '$12.00', reason: 'Shipping delay credit', status: 'Approved' as RefundStatus, meta: 'Maya Patel · Dec 8, 11:20 AM' },
  notes: [
    { body: 'Monitor arm arrived with a bent clamp. Customer sent photos by email.', meta: 'Maya Patel · Dec 8, 2:18 PM' },
    { body: 'Customer called about the chair delivery date. Advised 3–5 business days.', meta: 'Maya Patel · Dec 8, 10:05 AM' },
  ],
  newNote: { body: 'Offered a refund for the bent monitor arm clamp. Customer accepted.', meta: 'Maya Patel · Just now' },
  smallRefund: { id: 'RF-3017', amount: '79.90', amountFmt: '$79.90', reason: 'Damaged on arrival', note: 'Bent clamp on monitor arm, photos in support notes.' },
  largeRefund: { id: 'RF-3018', amount: '245.00', amountFmt: '$245.00', reason: 'Item not as described', note: 'Chair base cracked on arrival; customer requests refund.' },
}

export const QUEUE = [
  { id: 'RF-3018', order: 'ORD-10427', agent: 'Maya Patel', amount: '$245.00', reason: 'Item not as described', submitted: 'Dec 9, 10:02 AM' },
  { id: 'RF-3015', order: 'ORD-10398', agent: 'Maya Patel', amount: '$289.99', reason: 'Wrong item shipped', submitted: 'Dec 8, 2:02 PM' },
  { id: 'RF-3012', order: 'ORD-10371', agent: 'Maya Patel', amount: '$412.50', reason: 'Cancelled after shipment', submitted: 'Dec 7, 5:30 PM' },
]

export const AUDIT_APPROVAL = {
  ts: 'Dec 9, 2026 10:14:07', actor: 'Daniel Brooks', role: 'Supervisor', action: 'Refund Approved', target: 'RF-3018',
  details: 'Approved $245.00 refund on ORD-10427 (over Agent limit)',
}

export const AUDIT = [
  { ts: 'Dec 9, 2026 10:02:31', actor: 'Maya Patel', role: 'Agent', action: 'Refund Requested', target: 'RF-3018', details: '$245.00 on ORD-10427 exceeds $200.00 limit; sent for approval' },
  { ts: 'Dec 9, 2026 09:58:12', actor: 'Maya Patel', role: 'Agent', action: 'Note Added', target: 'ORD-10427', details: 'Offered a refund for the bent monitor arm clamp' },
  { ts: 'Dec 8, 2026 16:40:55', actor: 'Daniel Brooks', role: 'Supervisor', action: 'Refund Rejected', target: 'RF-3010', details: '$310.00 on ORD-10355; duplicate request' },
  { ts: 'Dec 8, 2026 15:21:09', actor: 'Maya Patel', role: 'Agent', action: 'Status Updated', target: 'ORD-10412', details: 'Processing → Shipped' },
  { ts: 'Dec 8, 2026 14:02:44', actor: 'Maya Patel', role: 'Agent', action: 'Refund Requested', target: 'RF-3015', details: '$289.99 on ORD-10398 exceeds $200.00 limit; sent for approval' },
  { ts: 'Dec 8, 2026 11:47:30', actor: 'Daniel Brooks', role: 'Supervisor', action: 'Refund Approved', target: 'RF-3011', details: 'Approved $215.00 refund on ORD-10360' },
  { ts: 'Dec 8, 2026 11:20:16', actor: 'Maya Patel', role: 'Agent', action: 'Refund Issued', target: 'RF-3004', details: '$12.00 on ORD-10427 (within Agent limit)' },
  { ts: 'Dec 7, 2026 17:30:18', actor: 'Maya Patel', role: 'Agent', action: 'Refund Requested', target: 'RF-3012', details: '$412.50 on ORD-10371 exceeds $200.00 limit; sent for approval' },
  { ts: 'Dec 7, 2026 16:05:51', actor: 'Maya Patel', role: 'Agent', action: 'Status Updated', target: 'ORD-10371', details: 'Shipped → Cancelled' },
  { ts: 'Dec 7, 2026 10:44:02', actor: 'Maya Patel', role: 'Agent', action: 'Refund Issued', target: 'RF-3009', details: '$35.00 on ORD-10388 (within Agent limit)' },
]

export const CUSTOMER_HISTORY = [
  { id: 'ORD-10427', status: 'Processing' as OrderStatus, date: 'Dec 8, 2026', total: '$312.40' },
  { id: 'ORD-10417', status: 'Delivered' as OrderStatus, date: 'Dec 5, 2026', total: '$96.00' },
  { id: 'ORD-10301', status: 'Delivered' as OrderStatus, date: 'Nov 18, 2026', total: '$418.20' },
  { id: 'ORD-10244', status: 'Delivered' as OrderStatus, date: 'Nov 2, 2026', total: '$264.75' },
]
