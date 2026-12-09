"use client";

import Chip from "@mui/material/Chip";
import Box from "@mui/material/Box";
import type { StatusTone } from "@/theme/theme";
import type { OrderStatus, RefundStatus } from "@/lib/api";

const STATUS: Record<OrderStatus | RefundStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: "Pending", tone: "warning" },
  PROCESSING: { label: "Processing", tone: "info" },
  SHIPPED: { label: "Shipped", tone: "primary" },
  DELIVERED: { label: "Delivered", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "error" },
  PENDING_APPROVAL: { label: "Pending Approval", tone: "warning" },
  APPROVED: { label: "Approved", tone: "success" },
  REJECTED: { label: "Rejected", tone: "error" },
  PROCESSED: { label: "Processed", tone: "primary" },
};

export const ORDER_STATUSES: OrderStatus[] = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
export const statusLabel = (s: OrderStatus | RefundStatus) => STATUS[s].label;

export default function StatusChip({ status }: { status: OrderStatus | RefundStatus }) {
  const { label, tone } = STATUS[status];
  return (
    <Chip
      size="small"
      label={label}
      icon={<Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: `status.${tone}.dot`, ml: "8px !important" }} />}
      sx={{ bgcolor: `status.${tone}.bg`, color: `status.${tone}.text`, height: 24, fontSize: 12, borderRadius: 999 }}
    />
  );
}
