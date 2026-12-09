"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { DataGrid, type GridColDef, type GridPaginationModel, type GridSortModel } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import SearchOffOutlined from "@mui/icons-material/SearchOffOutlined";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { type Dayjs } from "dayjs";
import StatusChip, { ORDER_STATUSES, statusLabel } from "@/components/StatusChip";
import { EmptyState, ErrorAlert, IdLink, Money } from "@/components/common";
import { api, type OrderRow, type OrderStatus, type Paged } from "@/lib/api";
import { formatCents } from "@/lib/currency";

function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function TwoLine({ primary, secondary }: { primary: React.ReactNode; secondary: React.ReactNode }) {
  return (
    <Box sx={{ minWidth: 0, lineHeight: 1.3 }}>
      <Typography variant="body1" noWrap sx={{ fontSize: 13, fontWeight: 500 }}>{primary}</Typography>
      <Typography variant="caption" color="text.secondary" noWrap component="div" sx={{ mt: 0.25 }}>{secondary}</Typography>
    </Box>
  );
}

export default function OrdersDataGrid({
  initialQuery = "", onOpenOrder, onClearSearch,
}: { initialQuery?: string; onOpenOrder: (id: string) => void; onClearSearch?: () => void }) {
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
  const clearFilters = () => {
    setStatus(""); setFrom(null); setTo(null); setSearch(""); resetPage();
    if (initialQuery) onClearSearch?.();
  };

  const columns: GridColDef<OrderRow>[] = [
    {
      field: "orderNumber", headerName: "Order #", width: 130,
      renderCell: (p) => <IdLink tabIndex={p.tabIndex} label={`Open order ${p.row.orderNumber}`} onClick={() => onOpenOrder(p.row.id)}>{p.value}</IdLink>,
    },
    {
      field: "customerName", headerName: "Customer", flex: 1, minWidth: 220, sortable: false,
      renderCell: (p) => <TwoLine primary={p.row.customerName} secondary={p.row.customerEmail} />,
    },
    { field: "status", headerName: "Status", width: 140, sortable: false, renderCell: (p) => <StatusChip status={p.row.status} /> },
    { field: "itemCount", headerName: "Items", width: 80, sortable: false, align: "right", headerAlign: "right", cellClassName: "tabular" },
    {
      field: "createdAt", headerName: "Created", width: 150,
      renderCell: (p) => <TwoLine primary={dayjs(p.row.createdAt).format("MMM D, YYYY")} secondary={dayjs(p.row.createdAt).format("h:mm A")} />,
    },
    {
      field: "refunds", headerName: "Refunds", width: 160, sortable: false,
      renderCell: (p) =>
        p.row.refundCount === 0 ? (
          p.row.rejectedRefunds > 0 ? (
            <Typography variant="body2" color="text.secondary">{p.row.rejectedRefunds} rejected</Typography>
          ) : (
            <Typography variant="body2" color="text.disabled" aria-label="No refunds">—</Typography>
          )
        ) : (
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            {p.row.pendingRefunds > 0 ? (
              <Tooltip title={`${p.row.pendingRefunds} awaiting Supervisor approval`}>
                <Box component="span" aria-label="Awaiting approval" sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: "warning.main", flexShrink: 0 }} />
              </Tooltip>
            ) : null}
            <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }} color="text.secondary">
              {p.row.refundCount} · {formatCents(p.row.refundedCents)}
            </Typography>
          </Stack>
        ),
    },
    {
      field: "total", headerName: "Total", width: 120, align: "right", headerAlign: "right",
      valueGetter: (_v, row) => row.totalCents, renderCell: (p) => <Money cents={p.row.totalCents} strong />,
    },
  ];

  const total = data?.total;

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1.5 }}>
          <TextField
            placeholder="Filter by order # or customer" value={search} sx={{ flex: "1 1 240px", minWidth: 200 }}
            onChange={(e) => { setSearch(e.target.value); resetPage(); }}
            slotProps={{
              htmlInput: { "aria-label": "Filter by order number or customer" },
              input: {
                startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment>,
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" edge="end" aria-label="Clear filter text" onClick={() => { setSearch(""); resetPage(); if (initialQuery) onClearSearch?.(); }}>
                      <CloseRounded fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />
          <TextField
            select label="Status" value={status} sx={{ width: { xs: "100%", sm: 170 } }}
            slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
            onChange={(e) => { setStatus(e.target.value as OrderStatus | ""); resetPage(); }}
          >
            <MenuItem value="">All statuses</MenuItem>
            {ORDER_STATUSES.map((s) => <MenuItem key={s} value={s}>{statusLabel(s)}</MenuItem>)}
          </TextField>
          <DatePicker label="From" value={from} onChange={(v) => { setFrom(v); resetPage(); }} maxDate={to ?? dayjs()} sx={{ width: { xs: "calc(50% - 6px)", sm: 165 } }} />
          <DatePicker label="To" value={to} onChange={(v) => { setTo(v); resetPage(); }} minDate={from ?? undefined} maxDate={dayjs()} sx={{ width: { xs: "calc(50% - 6px)", sm: 165 } }} />
          {filtered ? <Button onClick={clearFilters}>Clear filters</Button> : null}
          <Box sx={{ flexGrow: { md: 1 } }} />
          <Typography variant="body2" color="text.secondary" aria-live="polite" sx={{ fontVariantNumeric: "tabular-nums" }}>
            {total === undefined ? "" : `${total} ${total === 1 ? "order" : "orders"}`}
          </Typography>
          <Tooltip title="Refresh">
            <IconButton aria-label="Refresh orders" onClick={() => refetch()} sx={{ border: 1, borderColor: "divider" }}>
              <RefreshRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Paper>

      {error ? <ErrorAlert error={error} onRetry={() => refetch()} /> : null}

      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <DataGrid
          aria-label="Orders"
          rows={data?.rows ?? []}
          columns={columns}
          rowCount={data?.total ?? 0}
          loading={isFetching}
          rowHeight={56}
          columnHeaderHeight={44}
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
          slots={{
            noRowsOverlay: () => (
              <EmptyState
                icon={<SearchOffOutlined />}
                title={filtered ? "No orders match these filters" : "No orders yet"}
                body={filtered ? "Try a different order number, customer or date range." : "New orders will appear here."}
                action={filtered ? <Button variant="outlined" onClick={clearFilters}>Clear filters</Button> : undefined}
              />
            ),
          }}
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
          sx={{ "& .MuiDataGrid-row": { cursor: "pointer" }, "& .tabular": { fontVariantNumeric: "tabular-nums" }, "--DataGrid-overlayHeight": "240px" }}
        />
      </Paper>
    </Stack>
  );
}
