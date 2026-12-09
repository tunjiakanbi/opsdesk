"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { api, type NoteDto } from "@/lib/api";
import { fmtDateTime } from "@/components/common";
import { useToast } from "@/components/Providers";

/** Support note feed with a small input to append timestamped notes. */
export default function NoteFeed({ customerId, orderId, notes }: { customerId: string; orderId?: string; notes: NoteDto[] }) {
  const [body, setBody] = useState("");
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const toast = useToast();

  const add = useMutation({
    mutationFn: () => api<NoteDto>(`/api/customers/${customerId}/notes`, { method: "POST", body: JSON.stringify({ body, orderId }) }),
    onSuccess: (note) => {
      setBody("");
      setJustAdded(note.id);
      queryClient.invalidateQueries({ queryKey: ["order"] });
      queryClient.invalidateQueries({ queryKey: ["customer", customerId] });
      queryClient.invalidateQueries({ queryKey: ["audit"] });
      toast("Note added");
    },
  });

  return (
    <Stack spacing={1.5}>
      <Stack
        component="form"
        direction="row"
        spacing={1}
        sx={{ alignItems: "flex-start" }}
        onSubmit={(e) => { e.preventDefault(); if (body.trim()) add.mutate(); }}
      >
        <TextField
          fullWidth multiline maxRows={4}
          placeholder="Add a note for the team…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          error={add.isError}
          helperText={add.isError ? (add.error as Error).message : undefined}
          slotProps={{ htmlInput: { "aria-label": "New support note", maxLength: 2000 } }}
        />
        <Button type="submit" variant="contained" disabled={!body.trim() || add.isPending} sx={{ flexShrink: 0, height: 40 }}>
          {add.isPending ? "Adding…" : "Add Note"}
        </Button>
      </Stack>
      {notes.length === 0 ? (
        <Typography variant="body2" color="text.secondary">No support notes yet.</Typography>
      ) : (
        notes.map((n) => (
          <Box key={n.id} sx={{ p: 1.5, borderRadius: 1, bgcolor: n.id === justAdded ? "action.selected" : "action.hover" }}>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>{n.body}</Typography>
            <Typography variant="caption" color="text.secondary">
              {n.author.name} · {fmtDateTime(n.createdAt)}{n.orderNumber && !orderId ? ` · ${n.orderNumber}` : ""}
            </Typography>
          </Box>
        ))
      )}
    </Stack>
  );
}
