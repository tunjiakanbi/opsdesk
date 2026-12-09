"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { DataGrid, type GridColDef, type GridPaginationModel, type GridSortModel } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { type Dayjs } from "dayjs";
import StatusChip, { ORDER_STATUSES, statusLabel } from "@/components/StatusChip";
import { ErrorAlert, Money, Mono, fmtDateTime } from "@/components/common";
import { api, type OrderRow, type OrderStatus, type Paged } from "@/lib/api";

function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function OrdersDataGrid({ initialQuery = "", onOpenOrder }: { initialQuery?: string; onOpenOrder: (id: string) => void }) {
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [from, setFrom] = useState<Dayjs | null>(null);
  const [to, setTo] = useState<Dayjs | null>(null);
  const [search, setSearch] = useState(initialQuery);
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([{ field: "createdAt", sort: "desc" }]);
  const q = useDebounced(search.trim());

  // A new search from the App Bar replaces the local search box value
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSearch(initialQuery), [initialQuery]);

  const params = useMemo(() => {
    const sp = new URLSearchParams({ page: String(pagination.page), pageSize: String(pagination.pageSize) });
    if (status) sp.set("status", status);
    if (q) sp.set("q", q);
    if (from?.isValid()) sp.set("from", from.startOf("day").toISOString());
    if (to?.isValid()) sp.set("to", to.endOf("day").toISOString());
    const sort = sortModel[0];
    if (sort?.sort) {
      sp.set("sort", sort.field === "total" ? "totalCents" : sort.field);
      sp.set("order", sort.sort);
    }
    return sp.toString();
  }, [pagination, status, q, from, to, sortModel]);

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ["orders", params],
    queryFn: () => api<Paged<OrderRow>>(`/api/orders?${params}`),
    placeholderData: keepPreviousData,
  });

  const resetPage = () => setPagination((p) => ({ ...p, page: 0 }));
  const filtered = Boolean(status || q || from || to);

  const columns: GridColDef<OrderRow>[] = [
    { field: "orderNumber", headerName: "Order ID", width: 140, renderCell: (p) => <Mono>{p.value}</Mono> },
    { field: "customerName", headerName: "Customer", flex: 1, minWidth: 180, sortable: false },
    { field: "status", headerName: "Status", width: 160, sortable: false, renderCell: (p) => <StatusChip status={p.row.status} /> },
    { field: "createdAt", headerName: "Created Date", width: 210, valueFormatter: (v: string) => fmtDateTime(v) },
    {
      field: "total", headerName: "Total Amount", width: 150, align: "right", headerAlign: "right",
      valueGetter: (_v, row) => row.totalCents, renderCell: (p) => <Money cents={p.row.totalCents} />,
    },
    {
      field: "actions", headerName: "Actions", width: 110, sortable: false, align: "right", headerAlign: "right",
      renderCell: (p) => (
        <Button size="small" onClick={(e) => { e.stopPropagation(); onOpenOrder(p.row.id); }} aria-label={`View ${p.row.orderNumber}`}>
          View
        </Button>
      ),
    },
  ];

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
      <Stack direction="row" spacing={1.5} sx={{ p: 2, alignItems: "center", flexWrap: "wrap", rowGap: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <TextField
          select label="Status" value={status} sx={{ width: 180 }}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
          onChange={(e) => { setStatus(e.target.value as OrderStatus | ""); resetPage(); }}
        >
          <MenuItem value="">All statuses</MenuItem>
          {ORDER_STATUSES.map((s) => <MenuItem key={s} value={s}>{statusLabel(s)}</MenuItem>)}
        </TextField>
        <DatePicker label="From" value={from} onChange={(v) => { setFrom(v); resetPage(); }} maxDate={to ?? dayjs()} sx={{ width: 170 }} />
        <DatePicker label="To" value={to} onChange={(v) => { setTo(v); resetPage(); }} minDate={from ?? undefined} maxDate={dayjs()} sx={{ width: 170 }} />
        <TextField
          label="Search" placeholder="Order ID or customer" value={search} sx={{ width: 260 }}
          onChange={(e) => { setSearch(e.target.value); resetPage(); }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment> } }}
        />
        {filtered ? (
          <Button onClick={() => { setStatus(""); setFrom(null); setTo(null); setSearch(""); resetPage(); }}>Clear filters</Button>
        ) : null}
      </Stack>
      {error ? <Stack sx={{ p: 2 }}><ErrorAlert error={error} onRetry={() => refetch()} /></Stack> : null}
      <DataGrid
        aria-label="Orders"
        rows={data?.rows ?? []}
        columns={columns}
        rowCount={data?.total ?? 0}
        loading={isFetching}
        paginationMode="server"
        sortingMode="server"
        paginationModel={pagination}
        onPaginationModelChange={setPagination}
        sortModel={sortModel}
        onSortModelChange={(m) => { setSortModel(m); resetPage(); }}
        pageSizeOptions={[10, 25, 50]}
        onRowClick={(p) => onOpenOrder(String(p.id))}
        disableRowSelectionOnClick
        disableColumnMenu
        autoHeight
        slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
        localeText={{ noRowsLabel: filtered ? "No orders match these filters" : "No orders yet" }}
        sx={{ "& .MuiDataGrid-row": { cursor: "pointer" } }}
      />
    </Paper>
  );
}
