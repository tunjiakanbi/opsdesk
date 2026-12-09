"use client";

import { useQuery } from "@tanstack/react-query";
import { api, type Paged, type RefundDto } from "@/lib/api";

/** Refunds awaiting a Supervisor. Shared by the sidebar badge, the queue and page subtitles. */
export function usePendingRefunds() {
  return useQuery({
    queryKey: ["refunds", "PENDING_APPROVAL"],
    queryFn: () => api<Paged<RefundDto>>("/api/refunds?status=PENDING_APPROVAL"),
  });
}
