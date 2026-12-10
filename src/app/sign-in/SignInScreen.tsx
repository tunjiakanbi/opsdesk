"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonBase from "@mui/material/ButtonBase";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import CircularProgress from "@mui/material/CircularProgress";
import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlined from "@mui/icons-material/VisibilityOffOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import LogoMark from "@/components/LogoMark";
import { ApiError, api, type Role, type SessionUser } from "@/lib/api";
import { safeNext } from "@/lib/session";

const DEMO_PASSWORD = "opsdesk-demo";
const ACCOUNTS: { role: Role; name: string; initials: string; email: string; blurb: string }[] = [
  { role: "AGENT", name: "Maya Patel", initials: "MP", email: "maya.patel@opsdesk.dev", blurb: "Agent · issues refunds up to $200.00" },
  { role: "SUPERVISOR", name: "Daniel Brooks", initials: "DB", email: "daniel.brooks@opsdesk.dev", blurb: "Supervisor · approves the refund queue" },
];
const POINTS = ["Search and filter every order", "Refund limit enforced in the UI and on the server", "Read-only audit trail of who did what"];

const schema = z.object({
  email: z.string().trim().min(1, "Enter your email address").email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
type FormValues = z.infer<typeof schema>;

export default function SignInScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const next = safeNext(useSearchParams().get("next"));
  const [pending, setPending] = useState<Role | "form" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const signIn = async (body: { role: Role } | FormValues, which: Role | "form") => {
    setPending(which);
    setError(null);
    try {
      await api<{ user: SessionUser }>("/api/auth/sign-in", { method: "POST", body: JSON.stringify(body) });
      queryClient.clear();
      router.replace(next);
      router.refresh();
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? "Email or password is incorrect." : e instanceof Error ? e.message : "Couldn't sign in. Try again.");
      setPending(null);
    }
  };

  const busy = pending !== null;

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(420px, 5fr) 7fr" } }}>
      {/* Brand panel */}
      <Box
        component="aside"
        sx={(t) => ({
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          p: 8,
          color: "common.white",
          bgcolor: t.palette.mode === "light" ? "primary.main" : "#0D47A1",
        })}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <LogoMark size={40} inverse />
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: "20px" }}>OpsDesk</Typography>
            <Typography variant="caption">Order &amp; Refund Ops</Typography>
          </Box>
        </Stack>
        <Box sx={{ flexGrow: 1 }} />
        <Typography component="p" sx={{ fontSize: 36, lineHeight: "44px", fontWeight: 700, letterSpacing: -0.5, maxWidth: 440 }}>
          Orders, refunds and approvals in one place.
        </Typography>
        <Typography sx={{ mt: 2, maxWidth: 440, opacity: 0.92 }}>
          Agents resolve customer issues fast, Supervisors approve anything over $200.00, and every action lands in the audit log.
        </Typography>
        <Stack component="ul" spacing={1.5} sx={{ listStyle: "none", p: 0, mt: 3, mb: 0 }}>
          {POINTS.map((p) => (
            <Stack component="li" key={p} direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <CheckRounded fontSize="small" aria-hidden />
              <Typography>{p}</Typography>
            </Stack>
          ))}
        </Stack>
        <Box sx={{ flexGrow: 1 }} />
        <Typography variant="caption">Demo environment · sample data only</Typography>
      </Box>

      {/* Form panel */}
      <Box component="main" sx={{ display: "grid", placeItems: "center", px: { xs: 2.5, sm: 4 }, py: { xs: 5, md: 4 }, bgcolor: "background.paper" }}>
        <Stack spacing={3} sx={{ width: "100%", maxWidth: 400 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", display: { md: "none" } }}>
            <LogoMark size={36} />
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: "20px" }}>OpsDesk</Typography>
              <Typography variant="caption" color="text.secondary">Order &amp; Refund Ops</Typography>
            </Box>
          </Stack>

          <Box>
            <Typography variant="h1" sx={{ fontSize: 28, lineHeight: "36px" }}>Sign in</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.75 }}>Choose a demo account to explore OpsDesk. No password needed.</Typography>
          </Box>

          <Stack spacing={1.5} role="group" aria-label="Demo accounts">
            {ACCOUNTS.map((a) => (
              <ButtonBase
                key={a.role}
                disabled={busy}
                onClick={() => signIn({ role: a.role }, a.role)}
                aria-label={`Sign in as ${a.name}, ${a.blurb}`}
                sx={{
                  justifyContent: "flex-start", textAlign: "left", gap: 1.75, px: 2, py: 1.75, borderRadius: 3,
                  border: 1, borderColor: "divider", transition: "border-color 120ms, background-color 120ms",
                  "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
                  "&.Mui-disabled": { opacity: pending === a.role ? 1 : 0.6 },
                }}
              >
                <Avatar sx={{ width: 40, height: 40, fontSize: 14, fontWeight: 600, bgcolor: "status.primary.bg", color: "status.primary.text" }}>
                  {a.initials}
                </Avatar>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{a.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{a.blurb}</Typography>
                </Box>
                {pending === a.role ? (
                  <CircularProgress size={20} aria-label="Signing in" />
                ) : (
                  <ChevronRightRounded sx={{ color: "text.secondary" }} aria-hidden />
                )}
              </ButtonBase>
            ))}
          </Stack>

          <Divider sx={{ typography: "caption", color: "text.secondary" }}>or sign in with email</Divider>

          <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit((v) => signIn(v, "form"))}>
            {error ? (
              <Alert severity="error" role="alert">
                <AlertTitle sx={{ mb: 0.25 }}>{error}</AlertTitle>
                Check the spelling, or use a demo account above. The demo password is <strong>{DEMO_PASSWORD}</strong>.
              </Alert>
            ) : null}
            <TextField
              label="Email"
              type="email"
              autoComplete="username"
              fullWidth
              size="medium"
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
              {...register("email")}
            />
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              fullWidth
              size="medium"
              error={Boolean(errors.password) || Boolean(error)}
              helperText={errors.password?.message}
              {...register("password")}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                      >
                        {showPassword ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button type="submit" variant="contained" size="large" disabled={busy} sx={{ minHeight: 44 }}>
              {pending === "form" ? <CircularProgress size={20} color="inherit" aria-label="Signing in" /> : "Sign in"}
            </Button>
          </Stack>

          <Stack direction="row" spacing={1.25} sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default" }}>
            <InfoOutlined sx={{ fontSize: 18, color: "info.main", mt: "1px" }} aria-hidden />
            <Typography variant="caption" color="text.secondary">
              Demo accounts: {ACCOUNTS[0].email} or {ACCOUNTS[1].email} · password <strong>{DEMO_PASSWORD}</strong>
            </Typography>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}
