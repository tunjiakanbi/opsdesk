"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import ChevronRight from "@mui/icons-material/ChevronRight";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import CustomerDrawer from "@/components/CustomerDrawer";
import OrderDetailDrawer from "@/components/OrderDetailDrawer";
import { ErrorAlert, Money, PageHeader, fmtDate } from "@/components/common";
import { api, type CustomerRow, type Paged } from "@/lib/api";

export default function CustomersScreen() {
  const [search, setSearch] = useState("");
  const [openCustomer, setOpenCustomer] = useState<string | null>(null);
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ["customers"],
    queryFn: () => api<Paged<CustomerRow>>("/api/customers"),
  });
  const term = search.trim().toLowerCase();
  const rows = (data?.rows ?? []).filter((c) => !term || c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term));

  const columns: GridColDef<CustomerRow>[] = [
    { field: "name", headerName: "Name", flex: 1, minWidth: 180, renderCell: (p) => <strong style={{ fontWeight: 500 }}>{p.value}</strong> },
    { field: "email", headerName: "Email", flex: 1.2, minWidth: 220 },
    { field: "orderCount", headerName: "Total Orders", type: "number", width: 130 },
    {
      field: "lifetimeValueCents", headerName: "Lifetime Value", type: "number", width: 160,
      renderCell: (p) => <Money cents={p.row.lifetimeValueCents} />,
    },
    { field: "lastOrderAt", headerName: "Last Order Date", width: 160, valueFormatter: (v: string | null) => (v ? fmtDate(v) : "—") },
    { field: "open", headerName: "", width: 56, sortable: false, align: "right", renderCell: () => <ChevronRight fontSize="small" color="action" /> },
  ];

  return (
    <>
      <PageHeader title="Customers" subtitle={data ? `${data.total} customers · sorted by last order` : " "} />
      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
        <Stack direction="row" sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
          <TextField
            label="Search" placeholder="Name or email" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ width: 320 }}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment> } }}
          />
        </Stack>
        {error ? <Stack sx={{ p: 2 }}><ErrorAlert error={error} onRetry={() => refetch()} /></Stack> : null}
        <DataGrid
          aria-label="Customers"
          rows={rows}
          columns={columns}
          loading={isFetching && !data}
          onRowClick={(p) => setOpenCustomer(String(p.id))}
          disableRowSelectionOnClick
          disableColumnMenu
          autoHeight
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          pageSizeOptions={[25, 50]}
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
          localeText={{ noRowsLabel: term ? "No customers match your search" : "No customers yet" }}
          sx={{ "& .MuiDataGrid-row": { cursor: "pointer" } }}
        />
      </Paper>
      <CustomerDrawer customerId={openCustomer} onClose={() => setOpenCustomer(null)} onOpenOrder={setOpenOrder} />
      <OrderDetailDrawer orderId={openOrder} onClose={() => setOpenOrder(null)} />
    </>
  );
}
