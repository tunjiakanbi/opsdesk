"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Snackbar from "@mui/material/Snackbar";
import Alert, { type AlertColor } from "@mui/material/Alert";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getTheme } from "@/theme/theme";
import { ApiError, api, type Role } from "@/lib/api";
import { WHO_COOKIE, decodeJson, type WhoCookie } from "@/lib/session";

// ---------- Session (signed-in user) + light/dark mode ----------
type Mode = "light" | "dark";
interface DemoSession {
  /** The signed-in user, for display. Null until the browser has read it (and while signed out). */
  user: WhoCookie | null;
  role: Role;
  /** Signs in as the other demo account (the "Viewing as" switch). */
  switchTo: (r: Role) => Promise<void>;
  signOut: () => Promise<void>;
  mode: Mode;
  toggleMode: () => void;
}

// The display-only cookie the server sets at sign-in. It is never used for permissions.
const SESSION_EVENT = "opsdesk:session";
function readWho(): string {
  const prefix = `${WHO_COOKIE}=`;
  return document.cookie.split("; ").find((c) => c.startsWith(prefix))?.slice(prefix.length) ?? "";
}
function subscribeWho(onChange: () => void) {
  window.addEventListener(SESSION_EVENT, onChange);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener(SESSION_EVENT, onChange);
    window.removeEventListener("focus", onChange);
  };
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
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, refetchOnWindowFocus: false, retry: (n, err) => n < 1 && !(err instanceof ApiError && err.status === 401) } } }),
  );
  const [mode, setMode] = useState<Mode>("light");
  const [toast, setToast] = useState<Toast | null>(null);
  const rawWho = useSyncExternalStore(subscribeWho, readWho, () => "");
  const user = useMemo(() => (rawWho ? decodeJson<WhoCookie>(rawWho) : null), [rawWho]);
  const role: Role = user?.role ?? "AGENT";

  // Restore the saved colour mode after hydration (the server always renders light).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from localStorage after hydration
    setMode(readStored<Mode>("opsdesk.mode", ["light", "dark"], "light"));
  }, []);

  const switchTo = useCallback(
    async (r: Role) => {
      await api("/api/auth/sign-in", { method: "POST", body: JSON.stringify({ role: r }) });
      window.dispatchEvent(new Event(SESSION_EVENT));
      // Everything cached belonged to the previous user
      await queryClient.resetQueries();
    },
    [queryClient],
  );
  const signOut = useCallback(async () => {
    await api("/api/auth/sign-out", { method: "POST" }).catch(() => undefined);
    queryClient.clear();
    // A full page load on purpose: it drops every cached query and state from the previous session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/sign-in");
  }, [queryClient]);
  const toggleMode = useCallback(() => {
    setMode((m) => {
      const next = m === "light" ? "dark" : "light";
      try { window.localStorage.setItem("opsdesk.mode", next); } catch {}
      return next;
    });
  }, []);

  const session = useMemo(() => ({ user, role, switchTo, signOut, mode, toggleMode }), [user, role, switchTo, signOut, mode, toggleMode]);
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
