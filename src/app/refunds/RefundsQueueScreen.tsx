"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import TaskAltRounded from "@mui/icons-material/TaskAltRounded";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import StatusChip from "@/components/StatusChip";
import OrderDetailDrawer from "@/components/OrderDetailDrawer";
import { EmptyState, ErrorAlert, IdLink, Money, Mono, PageHeader, fmtDateTime } from "@/components/common";
import { usePendingRefunds } from "@/lib/hooks";
import { useDemoSession, useToast } from "@/components/Providers";
import { api, refundLabel, type Paged, type RefundDto } from "@/lib/api";
import { formatCents } from "@/lib/currency";

export default function RefundsQueueScreen() {
  const { role } = useDemoSession();
  const isSupervisor = role === "SUPERVISOR";
  const toast = useToast();
  const queryClient = useQueryClient();
  const [rejecting, setRejecting] = useState<RefundDto | null>(null);
  const [comment, setComment] = useState("");
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const [tab, setTab] = useState<"pending" | "all">("pending");

  const pendingQuery = usePendingRefunds();
  const allQuery = useQuery({
    queryKey: ["refunds", "ALL"],
    queryFn: () => api<Paged<RefundDto>>("/api/refunds"),
    enabled: tab === "all",
  });
  const { data, isFetching, error, refetch } = tab === "pending" ? pendingQuery : allQuery;
  const pendingRows = pendingQuery.data?.rows ?? [];

  const decide = useMutation({
    mutationFn: ({ refund, decision, comment }: { refund: RefundDto; decision: "approve" | "reject"; comment?: string }) =>
      api<RefundDto>(`/api/refunds/${refund.id}/${decision}`, { method: "PATCH", body: JSON.stringify(comment ? { comment } : {}) }),
    onSuccess: (r) => {
      for (const key of [["refunds"], ["reports"], ["audit"], ["order"], ["customer"], ["customers"]]) queryClient.invalidateQueries({ queryKey: key });
      toast(
        r.status === "APPROVED"
          ? `${refundLabel(r.number)} approved. ${formatCents(r.amountCents)} will be refunded to ${r.customerName}.`
          : `${refundLabel(r.number)} rejected.`,
        r.status === "APPROVED" ? "success" : "info",
      );
      setRejecting(null);
      setComment("");
    },
    onError: (e) => toast((e as Error).message, "error"),
  });

  const rows = data?.rows ?? [];
  const totalPending = pendingRows.reduce((s, r) => s + r.amountCents, 0);

  const columns: GridColDef<RefundDto>[] = [
    { field: "number", headerName: "Refund", width: 100, renderCell: (p) => <Mono>{refundLabel(p.row.number)}</Mono> },
    {
      field: "orderNumber", headerName: "Order", width: 110,
      renderCell: (p) => (
        <IdLink tabIndex={p.tabIndex} onClick={() => setOpenOrder(p.row.orderId)} label={`Open order ${p.row.orderNumber}`}>{p.row.orderNumber}</IdLink>
      ),
    },
    { field: "customerName", headerName: "Customer", flex: 1, minWidth: 140 },
    {
      field: "amountCents", headerName: "Amount", width: 120, align: "right", headerAlign: "right",
      renderCell: (p) => (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
          {p.row.amountCents > 20000 && p.row.status === "PENDING_APPROVAL" ? (
            <Tooltip title="Over the $200.00 Agent limit"><WarningAmberRounded sx={{ fontSize: 16, color: "warning.main" }} aria-label="Over Agent limit" /></Tooltip>
          ) : null}
          <Money cents={p.row.amountCents} strong />
        </Stack>
      ),
    },
    {
      field: "reason", headerName: "Reason", flex: 1, minWidth: 150,
      renderCell: (p) => <Typography variant="body2" noWrap title={p.row.note ? `${p.row.reason}: ${p.row.note}` : p.row.reason}>{p.row.reason}</Typography>,
    },
    {
      field: "createdAt", headerName: "Requested", width: 160,
      renderCell: (p) => (
        <Box sx={{ lineHeight: 1.3, minWidth: 0 }}>
          <Typography variant="body2" noWrap>{fmtDateTime(p.row.createdAt)}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap component="div">by {p.row.requestedBy.name}</Typography>
        </Box>
      ),
    },
    { field: "status", headerName: "Status", width: 160, renderCell: (p) => <StatusChip status={p.row.status} /> },
    ...(tab === "all"
      ? [{
          field: "approvedBy", headerName: "Decided by", width: 140,
          valueGetter: (_v: unknown, row: RefundDto) =>
            row.approvedBy?.name ?? (row.status === "APPROVED" || row.status === "PROCESSED" ? "Auto (within limit)" : "—"),
        } satisfies GridColDef<RefundDto>]
      : []),
    ...(tab === "pending" ? [
    {
      field: "actions", headerName: "Actions", width: 190, sortable: false, align: "right", headerAlign: "right",
      renderCell: (p) =>
        p.row.status !== "PENDING_APPROVAL" ? null : isSupervisor ? (
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="contained" color="success" disabled={decide.isPending}
              onClick={() => decide.mutate({ refund: p.row, decision: "approve" })} aria-label={`Approve ${refundLabel(p.row.number)}`}>
              Approve
            </Button>
            <Button size="small" variant="outlined" color="error" disabled={decide.isPending}
              onClick={() => setRejecting(p.row)} aria-label={`Reject ${refundLabel(p.row.number)}`}>
              Reject
            </Button>
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary">Awaiting Supervisor</Typography>
        ),
    } satisfies GridColDef<RefundDto>] : []),
  ];

  return (
    <>
      <PageHeader
        title="Refunds Queue"
        subtitle={pendingQuery.data ? `${pendingRows.length} awaiting approval · ${formatCents(totalPending)} total · Agent limit $200.00` : " "}
      />
      {!isSupervisor ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          View only. Only Supervisors can approve or reject refunds over the $200.00 Agent limit. Switch role in the top bar to review.
        </Alert>
      ) : null}
      {error ? <ErrorAlert error={error} onRetry={() => refetch()} /> : null}
      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <Box sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="Refund views">
            <Tab value="pending" label={`Pending approval${pendingQuery.data ? ` (${pendingRows.length})` : ""}`} />
            <Tab value="all" label="All refunds" />
          </Tabs>
        </Box>
        <DataGrid
          aria-label={tab === "pending" ? "Refunds awaiting approval" : "All refunds"}
          rows={rows}
          columns={columns}
          loading={isFetching && !data}
          disableRowSelectionOnClick
          disableColumnMenu
          autoHeight
          hideFooter={rows.length <= 25}
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
          rowHeight={56}
          getRowClassName={(p) => (p.row.status === "PENDING_APPROVAL" ? "row-pending" : "")}
          slots={{
            noRowsOverlay: () => (
              <EmptyState
                icon={<TaskAltRounded />}
                title={tab === "pending" ? "Nothing waiting for approval" : "No refunds yet"}
                body={tab === "pending" ? "Every refund over $200.00 has been reviewed. New requests from Agents appear here." : undefined}
              />
            ),
          }}
          sx={{
            "--DataGrid-overlayHeight": "240px",
            "& .row-pending": { boxShadow: (t) => `inset 3px 0 0 ${t.palette.warning.main}` },
          }}
        />
      </Paper>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1.5 }}>
        Refunds over $200.00 requested by Agents are created as Pending Approval and wait here. Every decision is written to the Audit Log.
      </Typography>

      <Dialog open={!!rejecting} onClose={() => setRejecting(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Reject {rejecting ? refundLabel(rejecting.number) : ""}?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            {rejecting ? `${formatCents(rejecting.amountCents)} on ${rejecting.orderNumber} for ${rejecting.customerName}. The Agent will see it as Rejected.` : null}
          </Typography>
          <TextField fullWidth multiline minRows={2} label="Reason (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejecting(null)}>Cancel</Button>
          <Button color="error" variant="contained" disabled={decide.isPending}
            onClick={() => rejecting && decide.mutate({ refund: rejecting, decision: "reject", comment: comment.trim() || undefined })}>
            Reject refund
          </Button>
        </DialogActions>
      </Dialog>
      <OrderDetailDrawer orderId={openOrder} onClose={() => setOpenOrder(null)} />
    </>
  );
}
