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
import StatusChip from "@/components/StatusChip";
import OrderDetailDrawer from "@/components/OrderDetailDrawer";
import { ErrorAlert, Money, Mono, PageHeader, fmtDateTime } from "@/components/common";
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

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ["refunds", "PENDING_APPROVAL"],
    queryFn: () => api<Paged<RefundDto>>("/api/refunds?status=PENDING_APPROVAL"),
  });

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
  const totalPending = rows.reduce((s, r) => s + r.amountCents, 0);

  const columns: GridColDef<RefundDto>[] = [
    { field: "number", headerName: "Refund ID", width: 110, renderCell: (p) => <Mono>{refundLabel(p.row.number)}</Mono> },
    {
      field: "orderNumber", headerName: "Order ID", width: 120,
      renderCell: (p) => (
        <Button size="small" sx={{ minWidth: 0, p: 0, fontFamily: "inherit" }} onClick={() => setOpenOrder(p.row.orderId)} aria-label={`Open order ${p.row.orderNumber}`}>
          <Mono>{p.row.orderNumber}</Mono>
        </Button>
      ),
    },
    { field: "customerName", headerName: "Customer", width: 150 },
    { field: "requestedBy", headerName: "Requesting Agent", width: 150, valueGetter: (_v, row) => row.requestedBy.name },
    {
      field: "amountCents", headerName: "Amount", width: 130, align: "right", headerAlign: "right",
      renderCell: (p) => (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
          {p.row.amountCents > 20000 ? (
            <Tooltip title="Over the $200.00 Agent limit"><WarningAmberRounded sx={{ fontSize: 16, color: "warning.main" }} aria-label="Over Agent limit" /></Tooltip>
          ) : null}
          <Money cents={p.row.amountCents} strong />
        </Stack>
      ),
    },
    { field: "reason", headerName: "Reason", flex: 1, minWidth: 160 },
    { field: "createdAt", headerName: "Requested", width: 170, valueFormatter: (v: string) => fmtDateTime(v) },
    { field: "status", headerName: "Status", width: 160, renderCell: (p) => <StatusChip status={p.row.status} /> },
    {
      field: "actions", headerName: "Actions", width: 190, sortable: false, align: "right", headerAlign: "right",
      renderCell: (p) =>
        isSupervisor ? (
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
    },
  ];

  return (
    <>
      <PageHeader
        title="Refunds Queue"
        subtitle={data ? `${rows.length} refunds awaiting approval · ${formatCents(totalPending)} total · Agent limit $200.00` : " "}
      />
      {!isSupervisor ? (
        <Alert severity="info" sx={{ mb: 2 }}>
          View only. Only Supervisors can approve or reject refunds over the $200.00 Agent limit. Switch role in the top bar to review.
        </Alert>
      ) : null}
      {error ? <ErrorAlert error={error} onRetry={() => refetch()} /> : null}
      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
        <DataGrid
          aria-label="Refunds awaiting approval"
          rows={rows}
          columns={columns}
          loading={isFetching && !data}
          disableRowSelectionOnClick
          disableColumnMenu
          autoHeight
          hideFooter={rows.length <= 25}
          slotProps={{ loadingOverlay: { variant: "skeleton", noRowsVariant: "skeleton" } }}
          localeText={{ noRowsLabel: "Nothing waiting. All refunds over $200.00 have been reviewed." }}
          sx={{ "& .MuiDataGrid-row": { boxShadow: (t) => `inset 3px 0 0 ${t.palette.warning.main}` } }}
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
