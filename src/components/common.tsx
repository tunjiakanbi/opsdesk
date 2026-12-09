"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import dayjs from "dayjs";
import { monoSx, tabularSx } from "@/theme/theme";
import { formatCents } from "@/lib/currency";

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.5, sm: 2 }} sx={{ alignItems: { sm: "flex-end" }, mb: 2.5 }}>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        {eyebrow ? <Box sx={{ mb: 0.5 }}>{eyebrow}</Box> : null}
        <Typography variant="h1">{title}</Typography>
        {subtitle ? <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5, minHeight: 20 }}>{subtitle}</Typography> : null}
      </Box>
      {actions ? <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>{actions}</Stack> : null}
    </Stack>
  );
}

/** Centered empty state for grids and panels: icon, message and an optional action. */
export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <Stack spacing={1} sx={{ alignItems: "center", justifyContent: "center", textAlign: "center", height: "100%", minHeight: 200, px: 3, py: 4 }}>
      {icon ? (
        <Box sx={{ width: 44, height: 44, borderRadius: "50%", display: "grid", placeItems: "center", bgcolor: "action.hover", color: "text.secondary", mb: 0.5 }}>
          {icon}
        </Box>
      ) : null}
      <Typography variant="body1" sx={{ fontWeight: 600 }}>{title}</Typography>
      {body ? <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>{body}</Typography> : null}
      {action ? <Box sx={{ pt: 1 }}>{action}</Box> : null}
    </Stack>
  );
}

/** Primary-coloured, keyboard-reachable ID link used in grid cells. */
export function IdLink({ children, onClick, label, tabIndex }: { children: ReactNode; onClick: () => void; label: string; tabIndex?: number }) {
  return (
    <Box
      component="button"
      type="button"
      tabIndex={tabIndex}
      aria-label={label}
      onClick={(e: React.MouseEvent) => { e.stopPropagation(); onClick(); }}
      sx={{
        ...tabularSx, p: 0, border: 0, background: "none", cursor: "pointer", color: "primary.main", fontWeight: 500, fontSize: 13,
        borderRadius: 0.5, "&:hover": { textDecoration: "underline" },
      }}
    >
      {children}
    </Box>
  );
}

export function ErrorAlert({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return (
    <Alert severity="error" action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : undefined}>
      {message}
    </Alert>
  );
}

export function SkeletonLines({ lines = 4, height = 20 }: { lines?: number; height?: number }) {
  return (
    <Stack spacing={1} aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} variant="rounded" height={height} />)}
    </Stack>
  );
}

export function Money({ cents, strong }: { cents: number; strong?: boolean }) {
  return <Box component="span" sx={{ ...tabularSx, fontWeight: strong ? 600 : 400 }}>{formatCents(cents)}</Box>;
}

export function Mono({ children }: { children: ReactNode }) {
  return <Box component="span" sx={tabularSx}>{children}</Box>;
}

/** Monospace code such as a SKU. */
export function Code({ children }: { children: ReactNode }) {
  return <Box component="span" sx={monoSx}>{children}</Box>;
}

export const fmtDateTime = (iso: string) => dayjs(iso).format("MMM D, YYYY, h:mm A");
export const fmtDate = (iso: string) => dayjs(iso).format("MMM D, YYYY");
