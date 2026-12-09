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
import Box from "@mui/material/Box";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import HourglassTopRounded from "@mui/icons-material/HourglassTopRounded";
import TaskAltRounded from "@mui/icons-material/TaskAltRounded";
import type { StatusTone } from "@/theme/theme";
import { ErrorAlert, Mono, PageHeader } from "@/components/common";
import { api, type AuditRow, type Paged, type ReportSummary } from "@/lib/api";
import { formatCents } from "@/lib/currency";
import dayjs from "dayjs";

const ACTION: Record<string, { label: string; tone: StatusTone }> = {
  REFUND_REQUESTED: { label: "Refund Requested", tone: "warning" },
  REFUND_ISSUED: { label: "Refund Issued", tone: "success" },
  REFUND_APPROVED: { label: "Refund Approved", tone: "success" },
  REFUND_REJECTED: { label: "Refund Rejected", tone: "error" },
  REFUND_PROCESSED: { label: "Refund Processed", tone: "primary" },
  NOTE_ADDED: { label: "Note Added", tone: "info" },
};

function ActionChip({ action }: { action: string }) {
  const a = ACTION[action] ?? { label: action, tone: "info" as StatusTone };
  return (
    <Chip size="small" label={a.label} sx={{ height: 24, fontSize: 12, borderRadius: 999, bgcolor: `status.${a.tone}.bg`, color: `status.${a.tone}.text` }} />
  );
}

function Kpi({ label, value, detail, loading, icon, tone }: { label: string; value: string; detail: string; loading: boolean; icon: React.ReactNode; tone: StatusTone }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1 }}>
          <Box aria-hidden sx={{ width: 36, height: 36, borderRadius: 1, display: "grid", placeItems: "center", bgcolor: `status.${tone}.bg`, color: `status.${tone}.text` }}>
            {icon}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>{label}</Typography>
        </Stack>
        {loading ? <Skeleton width="60%" height={40} /> : (
          <Typography sx={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3, lineHeight: "40px", fontVariantNumeric: "tabular-nums" }}>{value}</Typography>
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
    { field: "createdAt", headerName: "Timestamp", width: 180, renderCell: (p) => <Mono>{dayjs(p.row.createdAt).format("MMM D, YYYY HH:mm:ss")}</Mono> },
    {
      field: "actor", headerName: "Actor", width: 160, valueGetter: (_v, row) => row.actor.name,
      renderCell: (p) => (
        <Box sx={{ lineHeight: 1.3 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.row.actor.name}</Typography>
          <Typography variant="caption" color="text.secondary">{p.row.actor.role === "SUPERVISOR" ? "Supervisor" : "Agent"}</Typography>
        </Box>
      ),
    },
    { field: "action", headerName: "Action", width: 170, renderCell: (p) => <ActionChip action={p.row.action} /> },
    { field: "entityType", headerName: "Target", width: 100, valueFormatter: (v: string) => (v === "SupportNote" ? "Note" : v) },
    {
      field: "summary", headerName: "Details", flex: 1, minWidth: 260,
      renderCell: (p) => <Typography variant="body2" sx={{ whiteSpace: "normal", py: 1.25 }}>{p.row.summary}</Typography>,
    },
  ];

  return (
    <>
      <PageHeader title="Reports & Audit Log" subtitle="Refund KPIs and a read-only, newest-first record of every action." />
      {summary.error ? <ErrorAlert error={summary.error} onRetry={() => summary.refetch()} /> : null}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Kpi label="Refund Volume" icon={<PaymentsOutlined fontSize="small" />} tone="primary" loading={summary.isLoading} value={s ? formatCents(s.refundVolumeCents) : ""}
            detail={s ? `${s.approvedCount + s.processedCount} approved or processed refunds` : ""} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Kpi label="Pending Approvals" icon={<HourglassTopRounded fontSize="small" />} tone="warning" loading={summary.isLoading} value={s ? String(s.pendingApprovals) : ""}
            detail={s ? `${formatCents(s.pendingApprovalCents)} waiting for a Supervisor` : ""} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Kpi label="Processed Count" icon={<TaskAltRounded fontSize="small" />} tone="success" loading={summary.isLoading} value={s ? String(s.processedCount) : ""}
            detail={s ? `Paid out · ${s.rejectedCount} rejected` : ""} />
        </Grid>
      </Grid>

      {audit.error ? <ErrorAlert error={audit.error} onRetry={() => audit.refetch()} /> : null}
      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <Stack direction="row" sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider", alignItems: "baseline" }}>
          <Typography variant="h3" component="h2" sx={{ flexGrow: 1 }}>Audit Log</Typography>
          <Typography variant="body2" color="text.secondary">{audit.data ? `${audit.data.total} entries · newest first` : ""}</Typography>
        </Stack>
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
          getRowHeight={() => "auto"}
          getEstimatedRowHeight={() => 52}
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
        />
      </Paper>
    </>
  );
}
