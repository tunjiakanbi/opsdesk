export const REFUND_REASONS = [
  "Damaged on arrival",
  "Item not as described",
  "Wrong item shipped",
  "Shipping delay credit",
  "Duplicate charge",
  "Cancelled after shipment",
  "Customer changed mind",
  "Other",
] as const;

export type RefundReason = (typeof REFUND_REASONS)[number];
