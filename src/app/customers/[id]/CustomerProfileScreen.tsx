"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import MuiLink from "@mui/material/Link";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import EventOutlined from "@mui/icons-material/EventOutlined";
import StatusChip from "@/components/StatusChip";
import NoteFeed from "@/components/NoteFeed";
import OrderDetailDrawer from "@/components/OrderDetailDrawer";
import { ErrorAlert, IdLink, Money, PageHeader, SkeletonLines, fmtDate } from "@/components/common";
import { api, type CustomerDetail } from "@/lib/api";
import { formatCents } from "@/lib/currency";

type OrderLite = CustomerDetail["orders"][number];
const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ flex: 1, minWidth: 120, p: 1.5, borderRadius: 1, bgcolor: "action.hover" }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{value}</Typography>
    </Box>
  );
}

export default function CustomerProfileScreen() {
  const { id } = useParams<{ id: string }>();
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const { data: c, isLoading, error, refetch } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => api<CustomerDetail>(`/api/customers/${id}`),
  });
  const avg = c && c.orderCount ? Math.round(c.lifetimeValueCents / c.orderCount) : 0;

  const columns: GridColDef<OrderLite>[] = [
    {
      field: "orderNumber", headerName: "Order #", width: 140,
      renderCell: (p) => <IdLink tabIndex={p.tabIndex} label={`Open order ${p.row.orderNumber}`} onClick={() => setOpenOrder(p.row.id)}>{p.value}</IdLink>,
    },
    { field: "createdAt", headerName: "Date", flex: 1, minWidth: 130, valueFormatter: (v: string) => fmtDate(v) },
    { field: "status", headerName: "Status", width: 150, renderCell: (p) => <StatusChip status={p.row.status} /> },
    {
      field: "totalCents", headerName: "Total", width: 120, align: "right", headerAlign: "right",
      renderCell: (p) => <Money cents={p.row.totalCents} strong />,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={
          <Breadcrumbs aria-label="Breadcrumb" sx={{ fontSize: 13 }}>
            <MuiLink component={Link} href="/customers" underline="hover" color="text.secondary">Customers</MuiLink>
            <Typography color="text.primary" sx={{ fontSize: 13 }}>{c?.name ?? "Customer"}</Typography>
          </Breadcrumbs>
        }
        title={c?.name ?? "Customer"}
        subtitle={c ? `Customer since ${fmtDate(c.createdAt)}` : " "}
      />
      {error ? <ErrorAlert error={error} onRetry={() => refetch()} /> : null}
      {isLoading ? <SkeletonLines lines={6} height={48} /> : null}
      {c ? (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2}>
              <Card sx={{ p: 2.5 }}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} sx={{ alignItems: { sm: "center" } }}>
                  <Avatar sx={{ width: 56, height: 56, fontSize: 20, fontWeight: 600, bgcolor: "status.primary.bg", color: "status.primary.text" }}>
                    {initials(c.name)}
                  </Avatar>
                  <Stack spacing={0.5} sx={{ flexGrow: 1, minWidth: 0, color: "text.secondary" }}>
                    {[
                      [<EmailOutlined key="e" sx={{ fontSize: 16 }} />, <MuiLink key="m" href={`mailto:${c.email}`} underline="hover">{c.email}</MuiLink>],
                      [<PhoneOutlined key="p" sx={{ fontSize: 16 }} />, c.phone],
                      [<EventOutlined key="d" sx={{ fontSize: 16 }} />, `Last order ${c.orders[0] ? fmtDate(c.orders[0].createdAt) : "—"}`],
                    ].map(([icon, text], i) => (
                      <Stack key={i} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        {icon}
                        <Typography variant="body1" component="span" sx={{ color: i === 0 ? undefined : "text.primary" }}>{text}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
                <Stack direction="row" spacing={1.5} sx={{ mt: 2.5, flexWrap: "wrap", rowGap: 1.5 }}>
                  <Stat label="Total orders" value={String(c.orderCount)} />
                  <Stat label="Lifetime value" value={formatCents(c.lifetimeValueCents)} />
                  <Stat label="Avg. order" value={formatCents(avg)} />
                </Stack>
              </Card>

              <Paper variant="outlined" sx={{ overflow: "hidden" }}>
                <Typography variant="h3" component="h2" sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
                  Order history
                </Typography>
                <DataGrid
                  aria-label="Order history"
                  rows={c.orders}
                  columns={columns}
                  rowHeight={48}
                  columnHeaderHeight={44}
                  onRowClick={(p) => setOpenOrder(String(p.id))}
                  disableRowSelectionOnClick
                  disableColumnMenu
                  autoHeight
                  hideFooter={c.orders.length <= 10}
                  initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                  pageSizeOptions={[10, 25]}
                  localeText={{ noRowsLabel: "No orders yet" }}
                  sx={{ "& .MuiDataGrid-row": { cursor: "pointer" } }}
                />
              </Paper>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>Support notes</Typography>
              <NoteFeed customerId={c.id} notes={c.notes} />
            </Card>
          </Grid>
        </Grid>
      ) : null}
      <OrderDetailDrawer orderId={openOrder} onClose={() => setOpenOrder(null)} />
    </>
  );
}
