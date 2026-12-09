"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { DataGrid, type GridColDef, type GridPaginationModel } from "@mui/x-data-grid";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Skeleton from "@mui/material/Skeleton";
import Chip from "@mui/material/Chip";
import { ErrorAlert, Mono, PageHeader } from "@/components/common";
import { api, type AuditRow, type Paged, type ReportSummary } from "@/lib/api";
import { formatCents } from "@/lib/currency";
import dayjs from "dayjs";

const ACTION_LABEL: Record<string, string> = {
  REFUND_REQUESTED: "Refund Requested",
  REFUND_ISSUED: "Refund Issued",
  REFUND_APPROVED: "Refund Approved",
  REFUND_REJECTED: "Refund Rejected",
  REFUND_PROCESSED: "Refund Processed",
  NOTE_ADDED: "Note Added",
};

function Kpi({ label, value, detail, loading }: { label: string; value: string; detail: string; loading: boolean }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        {loading ? <Skeleton width="60%" height={40} /> : (
          <Typography sx={{ fontSize: 28, fontWeight: 700, lineHeight: "40px", fontVariantNumeric: "tabular-nums" }}>{value}</Typography>
        )}
        <Typography variant="caption" color="text.secondary">{loading ? <Skeleton width="80%" /> : detail}</Typography>
      </CardContent>
    </Card>
  );
}

export default function ReportsScreen() {
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const summary = useQuery({ queryKey: ["reports", "summary"], queryFn: () => api<ReportSummary>("/api/reports/summary") });
  const audit = useQuery({
    queryKey: ["audit", pagination],
    queryFn: () => api<Paged<AuditRow>>(`/api/reports/audit-log?page=${pagination.page}&pageSize=${pagination.pageSize}`),
    placeholderData: keepPreviousData,
  });
  const s = summary.data;

  const columns: GridColDef<AuditRow>[] = [
    { field: "createdAt", headerName: "Timestamp", width: 200, renderCell: (p) => <Mono>{dayjs(p.row.createdAt).format("MMM D, YYYY HH:mm:ss")}</Mono> },
    {
      field: "actor", headerName: "Actor", width: 230, valueGetter: (_v, row) => row.actor.name,
      renderCell: (p) => (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <span>{p.row.actor.name}</span>
          <Chip size="small" variant="outlined" label={p.row.actor.role === "SUPERVISOR" ? "Supervisor" : "Agent"} sx={{ height: 20, fontSize: 11 }} />
        </Stack>
      ),
    },
    { field: "action", headerName: "Action Type", width: 170, valueFormatter: (v: string) => ACTION_LABEL[v] ?? v, cellClassName: "action-cell" },
    { field: "entityType", headerName: "Target", width: 110 },
    { field: "summary", headerName: "Details", flex: 1, minWidth: 260 },
  ];

  return (
    <>
      <PageHeader title="Reports & Audit Log" subtitle="Refund KPIs and a read-only, newest-first record of every action." />
      {summary.error ? <ErrorAlert error={summary.error} onRetry={() => summary.refetch()} /> : null}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Kpi label="Refund Volume" loading={summary.isLoading} value={s ? formatCents(s.refundVolumeCents) : ""}
            detail={s ? `${s.approvedCount + s.processedCount} approved or processed refunds` : ""} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Kpi label="Pending Approvals" loading={summary.isLoading} value={s ? String(s.pendingApprovals) : ""}
            detail={s ? `${formatCents(s.pendingApprovalCents)} waiting for a Supervisor` : ""} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Kpi label="Processed Count" loading={summary.isLoading} value={s ? String(s.processedCount) : ""}
            detail={s ? `Paid out · ${s.rejectedCount} rejected` : ""} />
        </Grid>
      </Grid>

      <Typography variant="h2" component="h2" sx={{ mb: 1 }}>Audit Log</Typography>
      {audit.error ? <ErrorAlert error={audit.error} onRetry={() => audit.refetch()} /> : null}
      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
        <DataGrid
          aria-label="Audit log"
          rows={audit.data?.rows ?? []}
          columns={columns}
          rowCount={audit.data?.total ?? 0}
          loading={audit.isFetching}
          paginationMode="server"
          paginationModel={pagination}
          onPaginationModelChange={setPagination}
          pageSizeOptions={[25, 50, 100]}
          disableRowSelectionOnClick
          disableColumnMenu
          disableColumnSorting
          autoHeight
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
          sx={{ "& .action-cell": { fontWeight: 500 } }}
        />
      </Paper>
    </>
  );
}
