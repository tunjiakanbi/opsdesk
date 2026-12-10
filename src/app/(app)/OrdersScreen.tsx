"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "@mui/material/Button";
import OrdersDataGrid from "@/components/OrdersDataGrid";
import OrderDetailDrawer from "@/components/OrderDetailDrawer";
import { PageHeader } from "@/components/common";
import { useDemoSession } from "@/components/Providers";
import { usePendingRefunds } from "@/lib/hooks";

export default function OrdersScreen() {
  const q = useSearchParams().get("q") ?? "";
  const router = useRouter();
  const { role } = useDemoSession();
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const pending = usePendingRefunds().data?.total ?? 0;

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Open any order to see its items, refunds and support notes."
        actions={
          role === "SUPERVISOR" && pending > 0 ? (
            <Button component={Link} href="/refunds" variant="outlined">
              Review {pending} pending {pending === 1 ? "refund" : "refunds"}
            </Button>
          ) : undefined
        }
      />
      <OrdersDataGrid initialQuery={q} onOpenOrder={setOpenOrder} onClearSearch={() => router.replace("/")} />
      <OrderDetailDrawer orderId={openOrder} onClose={() => setOpenOrder(null)} />
    </>
  );
}
