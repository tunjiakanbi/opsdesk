// Client-side API helpers and the JSON shapes returned by the Route Handlers.

export type Role = "AGENT" | "SUPERVISOR";
export type OrderStatus = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
export type RefundStatus = "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "PROCESSED";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = await res.json().catch(() => ({}));
  // Session ended (expired, or signed out in another tab): back to sign-in, then return here.
  if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/api/auth/")) {
    const here = `${window.location.pathname}${window.location.search}`;
    // A full page load on purpose: it drops every cached query and state from the previous session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/sign-in?next=${encodeURIComponent(here)}`);
  }
  if (!res.ok) throw new ApiError(body?.error ?? `Request failed (${res.status})`, res.status);
  return body as T;
}

export const refundLabel = (n: number) => `RF-${String(n).padStart(4, "0")}`;

// ---------- Response shapes ----------
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  createdAt: string;
  totalCents: number;
  itemCount: number;
  /** Refunds that were not rejected. */
  refundCount: number;
  rejectedRefunds: number;
  /** Approved, processed and pending refunds (rejected ones excluded). */
  refundedCents: number;
  pendingRefunds: number;
}
export interface Paged<T> {
  rows: T[];
  total: number;
}
export interface UserLite {
  id: string;
  name: string;
  role: Role;
}
export interface RefundDto {
  id: string;
  number: number;
  orderId: string;
  orderNumber: string;
  customerName: string;
  amountCents: number;
  reason: string;
  note: string;
  status: RefundStatus;
  createdAt: string;
  requestedBy: UserLite;
  approvedBy: UserLite | null;
}
export interface NoteDto {
  id: string;
  body: string;
  createdAt: string;
  orderNumber: string | null;
  author: UserLite;
}
export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  totalCents: number;
  refundableCents: number;
  customer: { id: string; name: string; email: string; phone: string; orderCount: number; lifetimeValueCents: number };
  items: { id: string; sku: string; name: string; quantity: number; unitPriceCents: number }[];
  refunds: RefundDto[];
  notes: NoteDto[];
}
export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  orderCount: number;
  lifetimeValueCents: number;
  lastOrderAt: string | null;
}
export interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  orderCount: number;
  lifetimeValueCents: number;
  orders: { id: string; orderNumber: string; status: OrderStatus; createdAt: string; totalCents: number }[];
  notes: NoteDto[];
}
export interface ReportSummary {
  refundVolumeCents: number;
  pendingApprovals: number;
  pendingApprovalCents: number;
  processedCount: number;
  approvedCount: number;
  rejectedCount: number;
}
export interface AuditRow {
  id: string;
  createdAt: string;
  actor: UserLite;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}
