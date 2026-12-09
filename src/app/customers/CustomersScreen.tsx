"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import ChevronRight from "@mui/icons-material/ChevronRight";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import IconButton from "@mui/material/IconButton";
import CloseRounded from "@mui/icons-material/CloseRounded";
import PersonSearchOutlined from "@mui/icons-material/PersonSearchOutlined";
import { EmptyState, ErrorAlert, Money, PageHeader, fmtDate } from "@/components/common";
import { api, type CustomerRow, type Paged } from "@/lib/api";

export default function CustomersScreen() {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ["customers"],
    queryFn: () => api<Paged<CustomerRow>>("/api/customers"),
  });
  const term = search.trim().toLowerCase();
  const rows = (data?.rows ?? []).filter((c) => !term || c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term));

  const columns: GridColDef<CustomerRow>[] = [
    { field: "name", headerName: "Name", flex: 1, minWidth: 180, renderCell: (p) => (
        <Box component="span" sx={{ color: "primary.main", fontWeight: 500 }}>{p.value}</Box>
      ) },
    { field: "email", headerName: "Email", flex: 1.2, minWidth: 220, cellClassName: "muted" },
    { field: "orderCount", headerName: "Total Orders", type: "number", width: 130 },
    {
      field: "lifetimeValueCents", headerName: "Lifetime Value", type: "number", width: 160,
      renderCell: (p) => <Money cents={p.row.lifetimeValueCents} strong />,
    },
    { field: "lastOrderAt", headerName: "Last Order Date", width: 160, valueFormatter: (v: string | null) => (v ? fmtDate(v) : "—") },
    { field: "open", headerName: "", width: 56, sortable: false, align: "right", renderCell: () => <ChevronRight fontSize="small" color="action" aria-hidden /> },
  ];

  return (
    <>
      <PageHeader title="Customers" subtitle={data ? `${data.total} customers · sorted by last order` : " "} />
      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <Stack direction="row" sx={{ p: 2, borderBottom: 1, borderColor: "divider", alignItems: "center" }}>
          <TextField
            placeholder="Filter by name or email" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ width: 340, maxWidth: "100%" }}
            slotProps={{
              htmlInput: { "aria-label": "Filter customers by name or email" },
              input: {
                startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment>,
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" edge="end" aria-label="Clear filter" onClick={() => setSearch("")}><CloseRounded fontSize="small" /></IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />
          <Box sx={{ flexGrow: 1 }} />
          {data ? <Typography variant="body2" color="text.secondary">{rows.length} shown</Typography> : null}
        </Stack>
        {error ? <Stack sx={{ p: 2 }}><ErrorAlert error={error} onRetry={() => refetch()} /></Stack> : null}
        <DataGrid
          aria-label="Customers"
          rows={rows}
          columns={columns}
          loading={isFetching && !data}
          rowHeight={48}
          columnHeaderHeight={44}
          onRowClick={(p) => router.push(`/customers/${p.id}`)}
          disableRowSelectionOnClick
          disableColumnMenu
          autoHeight
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          pageSizeOptions={[25, 50]}
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
          slots={{
            noRowsOverlay: () => (
              <EmptyState icon={<PersonSearchOutlined />} title={term ? "No customers match your filter" : "No customers yet"}
                action={term ? <Button variant="outlined" onClick={() => setSearch("")}>Clear filter</Button> : undefined} />
            ),
          }}
          sx={{ "--DataGrid-overlayHeight": "240px", "& .MuiDataGrid-row": { cursor: "pointer" }, "& .muted": { color: "text.secondary" } }}
        />
      </Paper>
    </>
  );
}
