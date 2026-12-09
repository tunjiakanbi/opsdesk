"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Avatar from "@mui/material/Avatar";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Divider from "@mui/material/Divider";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import StatusChip from "@/components/StatusChip";
import NoteFeed from "@/components/NoteFeed";
import RefundWizard from "@/components/RefundWizard";
import { Code, ErrorAlert, Money, Mono, SkeletonLines, fmtDateTime } from "@/components/common";
import { api, refundLabel, type OrderDetail } from "@/lib/api";
import { formatCents } from "@/lib/currency";

const DRAWER_WIDTH = 520;

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Box component="section" aria-label={title}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 1 }}>
        <Typography variant="overline" color="text.secondary" component="h3" sx={{ flexGrow: 1 }}>{title}</Typography>
        {action}
      </Stack>
      {children}
    </Box>
  );
}

const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function OrderDetailDrawer({ orderId, onClose }: { orderId: string | null; onClose: () => void }) {
  const [wizardOpen, setWizardOpen] = useState(false);
  const { data: order, isLoading, error, refetch } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => api<OrderDetail>(`/api/orders/${orderId}`),
    enabled: !!orderId,
  });

  return (
    <Drawer
      anchor="right"
      open={!!orderId}
      onClose={onClose}
      transitionDuration={{ enter: 250, exit: 200 }}
      slotProps={{ paper: { sx: { width: { xs: "100%", sm: DRAWER_WIDTH }, display: "flex", flexDirection: "column", overflow: "hidden" }, "aria-label": "Order details" } }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start", px: 3, py: 2, borderBottom: 1, borderColor: "divider", flexShrink: 0 }}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h2" component="h2">{order ? `Order ${order.orderNumber}` : "Order"}</Typography>
          {order ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 0.75 }}>
              <StatusChip status={order.status} />
              <Typography variant="caption" color="text.secondary">Created {fmtDateTime(order.createdAt)}</Typography>
            </Stack>
          ) : null}
        </Box>
        <IconButton onClick={onClose} aria-label="Close order details"><CloseOutlined /></IconButton>
      </Stack>

      <Stack spacing={3} sx={{ px: 3, py: 2.5, overflowY: "auto", flexGrow: 1 }}>
        {error ? <ErrorAlert error={error} onRetry={() => refetch()} /> : null}
        {isLoading ? (
          <>
            <SkeletonLines lines={2} height={56} />
            <SkeletonLines lines={5} />
            <SkeletonLines lines={3} />
          </>
        ) : null}
        {order ? (
          <>
            <Section title="Customer">
              <Card sx={{ p: 2 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Avatar sx={{ bgcolor: "status.primary.bg", color: "status.primary.text", fontWeight: 500 }}>{initials(order.customer.name)}</Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{order.customer.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{order.customer.email} · {order.customer.phone}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {order.customer.orderCount} orders · Lifetime value {formatCents(order.customer.lifetimeValueCents)}
                    </Typography>
                  </Box>
                </Stack>
                <Button
                  component={Link}
                  href={`/customers/${order.customer.id}`}
                  size="small"
                  endIcon={<ArrowForwardRounded fontSize="small" />}
                  sx={{ mt: 1.5, ml: -0.75 }}
                >
                  View customer profile
                </Button>
              </Card>
            </Section>

            <Section title="Line items">
              <Card>
                <Table size="small" aria-label="Line items">
                  <TableHead>
                    <TableRow>
                      <TableCell>Item</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Unit price</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items.map((i) => (
                      <TableRow key={i.id}>
                        <TableCell>
                          {i.name}
                          <Typography variant="caption" color="text.secondary" component="div"><Code>{i.sku}</Code></Typography>
                        </TableCell>
                        <TableCell align="right"><Mono>{i.quantity}</Mono></TableCell>
                        <TableCell align="right"><Money cents={i.unitPriceCents} /></TableCell>
                        <TableCell align="right"><Money cents={i.unitPriceCents * i.quantity} /></TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3} sx={{ fontWeight: 500, borderBottom: 0 }}>Order total</TableCell>
                      <TableCell align="right" sx={{ borderBottom: 0 }}><Money cents={order.totalCents} strong /></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Card>
            </Section>

            <Section title="Refunds">
              <Stack spacing={1}>
                {order.refunds.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">No refunds on this order.</Typography>
                ) : (
                  order.refunds.map((r) => (
                    <Card key={r.id} sx={{ px: 1.5, py: 1.25, bgcolor: r.status === "PENDING_APPROVAL" ? "status.warning.bg" : undefined }}>
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="body2">
                            <Mono>{refundLabel(r.number)}</Mono> · <Money cents={r.amountCents} strong />
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {r.reason} · {r.requestedBy.name} · {fmtDateTime(r.createdAt)}
                            {r.status === "PENDING_APPROVAL" ? " · Awaiting Supervisor" : ""}
                          </Typography>
                        </Box>
                        <StatusChip status={r.status} />
                      </Stack>
                    </Card>
                  ))
                )}
              </Stack>
            </Section>

            <Divider />

            <Section title="Support notes">
              <NoteFeed customerId={order.customer.id} orderId={order.id} notes={order.notes} />
            </Section>
          </>
        ) : null}
      </Stack>

      {order ? (
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: "center", px: 3, py: 2, borderTop: 1, borderColor: "divider", flexShrink: 0, bgcolor: "background.paper" }}
        >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="caption" color="text.secondary" component="div">Still refundable</Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}><Money cents={order.refundableCents} strong /></Typography>
          </Box>
          <Button variant="contained" onClick={() => setWizardOpen(true)} disabled={order.refundableCents <= 0} sx={{ minWidth: 180 }}>
            {order.refundableCents <= 0 ? "Fully refunded" : "Issue Refund"}
          </Button>
        </Stack>
      ) : null}

      {order ? <RefundWizard open={wizardOpen} order={order} onClose={() => setWizardOpen(false)} /> : null}
    </Drawer>
  );
}
