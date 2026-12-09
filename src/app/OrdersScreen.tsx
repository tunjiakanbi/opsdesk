"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import OrdersDataGrid from "@/components/OrdersDataGrid";
import OrderDetailDrawer from "@/components/OrderDetailDrawer";
import { PageHeader } from "@/components/common";

export default function OrdersScreen() {
  const q = useSearchParams().get("q") ?? "";
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  return (
    <>
      <PageHeader title="Orders" subtitle="Click any order to see its details, refunds and support notes." />
      <OrdersDataGrid initialQuery={q} onOpenOrder={setOpenOrder} />
      <OrderDetailDrawer orderId={openOrder} onClose={() => setOpenOrder(null)} />
    </>
  );
}
