"use client";

import { useMemo, useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Checkbox from "@mui/material/Checkbox";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import { useDemoSession, useToast } from "@/components/Providers";
import { Money, Mono } from "@/components/common";
import StatusChip from "@/components/StatusChip";
import { api, refundLabel, type OrderDetail, type RefundDto } from "@/lib/api";
import { AGENT_REFUND_LIMIT_CENTS, formatCents, parseUsdToCents } from "@/lib/currency";
import { REFUND_REASONS } from "@/lib/refund-reasons";

const STEPS = ["Select Items", "Reason & Amount", "Review"];

function makeSchema(refundableCents: number) {
  return z.object({
    items: z.record(z.string(), z.object({ selected: z.boolean(), quantity: z.number().int().min(1) })),
    amount: z
      .string()
      .trim()
      .min(1, "Enter a refund amount")
      .refine((v) => !Number.isNaN(parseUsdToCents(v)), "Enter an amount like 79.90")
      .refine((v) => parseUsdToCents(v) > 0, "Amount must be more than $0.00")
      .refine((v) => parseUsdToCents(v) <= refundableCents, `Amount can't exceed ${formatCents(refundableCents)} still refundable`),
    reason: z.enum(REFUND_REASONS, { message: "Choose a reason" }),
    note: z.string().trim().max(1000, "Keep the note under 1,000 characters"),
  });
}
type FormInput = z.input<ReturnType<typeof makeSchema>>;

export default function RefundWizard({ open, order, onClose }: { open: boolean; order: OrderDetail; onClose: () => void }) {
  const { role } = useDemoSession();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const schema = useMemo(() => makeSchema(order.refundableCents), [order.refundableCents]);

  const defaults: FormInput = useMemo(
    () => ({
      items: Object.fromEntries(order.items.map((i) => [i.id, { selected: false, quantity: i.quantity }])),
      amount: "",
      reason: undefined as unknown as FormInput["reason"],
      note: "",
    }),
    [order.items],
  );
  const { control, handleSubmit, trigger, setValue, getValues, reset, formState } = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
    mode: "onTouched",
  });

  const items = useWatch({ control, name: "items" });
  const amountText = useWatch({ control, name: "amount" });
  const reason = useWatch({ control, name: "reason" });
  const note = useWatch({ control, name: "note" });

  const selectedCents = order.items.reduce((sum, i) => (items?.[i.id]?.selected ? sum + i.unitPriceCents * (items[i.id].quantity ?? 1) : sum), 0);
  const amountCents = parseUsdToCents(amountText ?? "");
  // Browser half of the dual enforcement rule; the API enforces it again.
  const overLimit = role === "AGENT" && amountCents > AGENT_REFUND_LIMIT_CENTS;
  const submitLabel = overLimit ? "Submit for Supervisor Approval" : role === "AGENT" ? "Approve & Issue Refund" : "Issue Refund";

  const submit = useMutation({
    mutationFn: (values: FormInput) =>
      api<RefundDto>("/api/refunds", {
        method: "POST",
        body: JSON.stringify({
          orderId: order.id,
          amountCents: parseUsdToCents(values.amount), // USD → integer cents before submitting
          reason: values.reason,
          note: values.note,
          items: order.items
            .filter((i) => values.items[i.id]?.selected)
            .map((i) => ({ orderItemId: i.id, quantity: values.items[i.id].quantity })),
        }),
      }),
    onSuccess: (refund) => {
      for (const key of [["orders"], ["order", order.id], ["refunds"], ["reports"], ["audit"], ["customer"], ["customers"]]) {
        queryClient.invalidateQueries({ queryKey: key });
      }
      toast(
        refund.status === "PENDING_APPROVAL"
          ? `${refundLabel(refund.number)} for ${formatCents(refund.amountCents)} sent for Supervisor approval.`
          : `${refundLabel(refund.number)} for ${formatCents(refund.amountCents)} issued to ${refund.customerName}.`,
        refund.status === "PENDING_APPROVAL" ? "info" : "success",
      );
      close();
    },
  });

  function close() {
    onClose();
    // Reset after the closing transition
    setTimeout(() => { reset(defaults); setStep(0); submit.reset(); }, 250);
  }

  async function next() {
    if (step === 0) {
      // Prefill the amount from the selected items unless the user already typed one
      if (!formState.dirtyFields.amount && selectedCents > 0) {
        setValue("amount", (Math.min(selectedCents, order.refundableCents) / 100).toFixed(2));
      }
      setStep(1);
    } else if (step === 1) {
      if (await trigger(["amount", "reason", "note"])) setStep(2);
    }
  }

  const limitAlert = overLimit ? (
    <Alert severity="warning">
      <AlertTitle>Supervisor approval required</AlertTitle>
      Agent refunds over $200.00 need Supervisor approval. This refund will be set to Pending Approval and added to the Refunds Queue.
    </Alert>
  ) : null;

  return (
    <Dialog open={open} onClose={submit.isPending ? undefined : close} maxWidth={false} slotProps={{ paper: { sx: { width: 560 } } }} aria-labelledby="refund-title">
      <DialogTitle id="refund-title" sx={{ pb: 0.5 }}>
        Issue Refund
        <Typography variant="body2" color="text.secondary">
          {order.orderNumber} · {order.customer.name} · Paid {formatCents(order.totalCents)} · Refundable {formatCents(order.refundableCents)}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Stepper activeStep={step} sx={{ my: 2 }}>
          {STEPS.map((label) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
        </Stepper>

        {step === 0 ? (
          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">Select the items being refunded, or skip for a credit such as a shipping delay.</Typography>
            {order.items.map((i) => (
              <Stack key={i.id} direction="row" spacing={1} sx={{ alignItems: "center", border: 1, borderColor: "divider", borderRadius: 1, pr: 1.5 }}>
                <Controller
                  control={control}
                  name={`items.${i.id}.selected`}
                  render={({ field }) => (
                    <Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)} slotProps={{ input: { "aria-label": `Refund ${i.name}` } }} />
                  )}
                />
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body2">{i.name}</Typography>
                  <Typography variant="caption" color="text.secondary"><Money cents={i.unitPriceCents} /> each · ordered {i.quantity}</Typography>
                </Box>
                <Controller
                  control={control}
                  name={`items.${i.id}.quantity`}
                  render={({ field }) => (
                    <TextField select label="Qty" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} sx={{ width: 80 }} disabled={!items?.[i.id]?.selected}>
                      {Array.from({ length: i.quantity }, (_, n) => <MenuItem key={n + 1} value={n + 1}>{n + 1}</MenuItem>)}
                    </TextField>
                  )}
                />
              </Stack>
            ))}
            <Typography variant="body2" sx={{ textAlign: "right", pt: 1 }}>Selected items: <Money cents={selectedCents} strong /></Typography>
          </Stack>
        ) : null}

        {step === 1 ? (
          <Stack spacing={2} sx={{ pt: 1 }}>
            {limitAlert}
            <Controller
              control={control}
              name="amount"
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Refund amount"
                  autoFocus
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message ?? (role === "AGENT" ? "Agent limit: $200.00" : "Supervisors have no refund limit")}
                        slotProps={{
                    input: { startAdornment: <InputAdornment position="start">$</InputAdornment>, sx: { fontVariantNumeric: "tabular-nums" } },
                    htmlInput: { inputMode: "decimal" },
                  }}
                />
              )}
            />
            <Controller
              control={control}
              name="reason"
              render={({ field, fieldState }) => (
                <TextField select label="Reason" {...field} value={field.value ?? ""} error={!!fieldState.error} helperText={fieldState.error?.message}>
                  {REFUND_REASONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                </TextField>
              )}
            />
            <Controller
              control={control}
              name="note"
              render={({ field, fieldState }) => (
                <TextField {...field} label="Internal note" multiline minRows={3} error={!!fieldState.error} helperText={fieldState.error?.message ?? "Visible to your team in the audit log"} />
              )}
            />
          </Stack>
        ) : null}

        {step === 2 ? (
          <Stack spacing={2} sx={{ pt: 1 }}>
            {limitAlert}
            <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: "140px 1fr", rowGap: 1, "& dt": { color: "text.secondary" }, "& dd": { m: 0 }, p: 2, borderRadius: 1, bgcolor: "action.hover" }}>
              <dt>Order</dt><dd><Mono>{order.orderNumber}</Mono> · {order.customer.name}</dd>
              <dt>Amount</dt><dd><Money cents={Number.isNaN(amountCents) ? 0 : amountCents} strong /></dd>
              <dt>Reason</dt><dd>{reason}</dd>
              <dt>Items</dt>
              <dd>{order.items.filter((i) => getValues(`items.${i.id}.selected`)).map((i) => `${i.name} × ${getValues(`items.${i.id}.quantity`)}`).join(", ") || "None (credit)"}</dd>
              <dt>Note</dt><dd>{note || "—"}</dd>
              <Box component="dt" sx={{ alignSelf: "center" }}>Resulting status</Box>
              <dd><StatusChip status={overLimit ? "PENDING_APPROVAL" : "APPROVED"} /></dd>
            </Box>
            <Divider />
            <Typography variant="body2" color="text.secondary">
              {overLimit
                ? "Nothing is refunded until a Supervisor approves this request."
                : "The refund is approved immediately and goes back to the original payment method."}
            </Typography>
            {submit.isError ? <Alert severity="error">{(submit.error as Error).message}</Alert> : null}
          </Stack>
        ) : null}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={close} disabled={submit.isPending}>Cancel</Button>
        <Box sx={{ flexGrow: 1 }} />
        {step > 0 ? <Button onClick={() => setStep((s) => s - 1)} disabled={submit.isPending}>Back</Button> : null}
        {step < 2 ? (
          <Button variant="contained" onClick={next}>{step === 0 && selectedCents === 0 ? "Skip" : "Next"}</Button>
        ) : (
          <Button
            variant="contained"
            disabled={submit.isPending}
            onClick={handleSubmit((v) => submit.mutate(v))}
          >
            {submit.isPending ? "Submitting…" : submitLabel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
