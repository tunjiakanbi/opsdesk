"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Snackbar from "@mui/material/Snackbar";
import Alert, { type AlertColor } from "@mui/material/Alert";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getTheme } from "@/theme/theme";
import { setActiveRole, type Role } from "@/lib/api";

// ---------- Demo session: active role + light/dark mode ----------
type Mode = "light" | "dark";
interface DemoSession {
  role: Role;
  setRole: (r: Role) => void;
  mode: Mode;
  toggleMode: () => void;
}
const SessionContext = createContext<DemoSession | null>(null);

export function useDemoSession(): DemoSession {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useDemoSession must be used inside <Providers>");
  return ctx;
}

// ---------- Toasts ----------
type Toast = { message: string; severity: AlertColor };
const ToastContext = createContext<(message: string, severity?: AlertColor) => void>(() => {});
export const useToast = () => useContext(ToastContext);

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = window.localStorage.getItem(key);
    return v && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: false } } }),
  );
  const [role, setRoleState] = useState<Role>("AGENT");
  const [mode, setMode] = useState<Mode>("light");
  const [toast, setToast] = useState<Toast | null>(null);

  // Restore saved preferences after hydration (server always renders Agent + light).
  useEffect(() => {
    const savedRole = readStored<Role>("opsdesk.role", ["AGENT", "SUPERVISOR"], "AGENT");
    const savedMode = readStored<Mode>("opsdesk.mode", ["light", "dark"], "light");
    setActiveRole(savedRole);
    /* eslint-disable react-hooks/set-state-in-effect -- syncing from localStorage after hydration */
    setRoleState(savedRole);
    setMode(savedMode);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const setRole = useCallback(
    (r: Role) => {
      setActiveRole(r);
      setRoleState(r);
      try { window.localStorage.setItem("opsdesk.role", r); } catch {}
      // Data such as the refunds queue depends on who is acting
      queryClient.invalidateQueries();
    },
    [queryClient],
  );
  const toggleMode = useCallback(() => {
    setMode((m) => {
      const next = m === "light" ? "dark" : "light";
      try { window.localStorage.setItem("opsdesk.mode", next); } catch {}
      return next;
    });
  }, []);

  const session = useMemo(() => ({ role, setRole, mode, toggleMode }), [role, setRole, mode, toggleMode]);
  const theme = useMemo(() => getTheme(mode), [mode]);
  const showToast = useCallback((message: string, severity: AlertColor = "success") => setToast({ message, severity }), []);

  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <QueryClientProvider client={queryClient}>
            <SessionContext.Provider value={session}>
              <ToastContext.Provider value={showToast}>
                {children}
                <Snackbar
                  open={!!toast}
                  autoHideDuration={5000}
                  onClose={() => setToast(null)}
                  anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                >
                  {toast ? (
                    <Alert variant="filled" severity={toast.severity} onClose={() => setToast(null)} sx={{ minWidth: 320 }}>
                      {toast.message}
                    </Alert>
                  ) : undefined}
                </Snackbar>
              </ToastContext.Provider>
            </SessionContext.Provider>
          </QueryClientProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
