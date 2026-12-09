"use client";

import { useQuery } from "@tanstack/react-query";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Card from "@mui/material/Card";
import Avatar from "@mui/material/Avatar";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import StatusChip from "@/components/StatusChip";
import NoteFeed from "@/components/NoteFeed";
import { ErrorAlert, Money, Mono, SkeletonLines, fmtDate } from "@/components/common";
import { api, type CustomerDetail } from "@/lib/api";
import { formatCents } from "@/lib/currency";

const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function CustomerDrawer({
  customerId, onClose, onOpenOrder,
}: { customerId: string | null; onClose: () => void; onOpenOrder: (orderId: string) => void }) {
  const { data: c, isLoading, error, refetch } = useQuery({
    queryKey: ["customer", customerId],
    queryFn: () => api<CustomerDetail>(`/api/customers/${customerId}`),
    enabled: !!customerId,
  });
  const avg = c && c.orderCount ? Math.round(c.lifetimeValueCents / c.orderCount) : 0;

  return (
    <Drawer
      anchor="right"
      open={!!customerId}
      onClose={onClose}
      transitionDuration={{ enter: 250, exit: 200 }}
      slotProps={{ paper: { sx: { width: { xs: "100%", sm: 560 } }, "aria-label": "Customer profile" } }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 3, py: 2, borderBottom: 1, borderColor: "divider" }}>
        {c ? <Avatar sx={{ bgcolor: "status.primary.bg", color: "status.primary.text", fontWeight: 500 }}>{initials(c.name)}</Avatar> : null}
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h3" component="h2">{c?.name ?? "Customer"}</Typography>
          {c ? <Typography variant="body2" color="text.secondary">{c.email} · {c.phone}</Typography> : null}
        </Box>
        <IconButton onClick={onClose} aria-label="Close customer profile"><CloseOutlined /></IconButton>
      </Stack>
      <Stack spacing={3} sx={{ px: 3, py: 2.5, overflowY: "auto" }}>
        {error ? <ErrorAlert error={error} onRetry={() => refetch()} /> : null}
        {isLoading ? <><SkeletonLines lines={1} height={64} /><SkeletonLines lines={6} /></> : null}
        {c ? (
          <>
            <Stack direction="row" spacing={1.5}>
              {[
                ["Total orders", String(c.orderCount)],
                ["Lifetime value", formatCents(c.lifetimeValueCents)],
                ["Avg. order", formatCents(avg)],
              ].map(([label, value]) => (
                <Card key={label} sx={{ p: 1.5, flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">{label}</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{value}</Typography>
                </Card>
              ))}
            </Stack>
            <Typography variant="caption" color="text.secondary">Customer since {fmtDate(c.createdAt)}</Typography>

            <Box component="section" aria-label="Order history">
              <Typography variant="h3" sx={{ mb: 1 }}>Order history</Typography>
              <TableContainer component={Card} sx={{ maxHeight: 320 }}>
                <Table size="small" stickyHeader aria-label="Order history">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {c.orders.map((o) => (
                      <TableRow
                        key={o.id} hover tabIndex={0} sx={{ cursor: "pointer" }}
                        onClick={() => onOpenOrder(o.id)}
                        onKeyDown={(e) => { if (e.key === "Enter") onOpenOrder(o.id); }}
                      >
                        <TableCell><Mono>{o.orderNumber}</Mono></TableCell>
                        <TableCell>{fmtDate(o.createdAt)}</TableCell>
                        <TableCell><StatusChip status={o.status} /></TableCell>
                        <TableCell align="right"><Money cents={o.totalCents} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            <Box component="section" aria-label="Support notes">
              <Typography variant="h3" sx={{ mb: 1 }}>Support notes</Typography>
              <NoteFeed customerId={c.id} notes={c.notes} />
            </Box>
          </>
        ) : null}
      </Stack>
    </Drawer>
  );
}
