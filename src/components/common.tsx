"use client";

import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import dayjs from "dayjs";
import { tabularSx } from "@/theme/theme";
import { formatCents } from "@/lib/currency";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2 }}>
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="h1">{title}</Typography>
        {subtitle ? <Typography variant="body2" color="text.secondary">{subtitle}</Typography> : null}
      </Box>
      {actions}
    </Stack>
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
  return <Box component="span" sx={{ ...tabularSx, fontWeight: strong ? 500 : 400 }}>{formatCents(cents)}</Box>;
}

export function Mono({ children }: { children: ReactNode }) {
  return <Box component="span" sx={tabularSx}>{children}</Box>;
}

export const fmtDateTime = (iso: string) => dayjs(iso).format("MMM D, YYYY, h:mm A");
export const fmtDate = (iso: string) => dayjs(iso).format("MMM D, YYYY");
