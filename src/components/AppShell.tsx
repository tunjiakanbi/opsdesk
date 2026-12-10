"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { alpha } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import UndoOutlined from "@mui/icons-material/UndoOutlined";
import PeopleOutline from "@mui/icons-material/PeopleOutlined";
import AssessmentOutlined from "@mui/icons-material/AssessmentOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import CloseRounded from "@mui/icons-material/CloseRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import SwapHorizRounded from "@mui/icons-material/SwapHorizRounded";
import KeyboardArrowDownRounded from "@mui/icons-material/KeyboardArrowDownRounded";
import ButtonBase from "@mui/material/ButtonBase";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import { useDemoSession, useToast } from "@/components/Providers";
import { usePendingRefunds } from "@/lib/hooks";
import LogoMark from "@/components/LogoMark";
import type { Role } from "@/lib/api";

export const SIDEBAR_WIDTH = 248;
export const APPBAR_HEIGHT = 56;

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: "pending";
};
const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Operations",
    items: [
      {
        href: "/",
        label: "Orders",
        icon: <ReceiptLongOutlined fontSize="small" />,
      },
      {
        href: "/refunds",
        label: "Refunds Queue",
        icon: <UndoOutlined fontSize="small" />,
        badge: "pending",
      },
      {
        href: "/customers",
        label: "Customers",
        icon: <PeopleOutline fontSize="small" />,
      },
    ],
  },
  {
    section: "Insights",
    items: [
      {
        href: "/reports",
        label: "Reports & Audit Log",
        icon: <AssessmentOutlined fontSize="small" />,
      },
    ],
  },
];

const USERS: Record<
  Role,
  { name: string; initials: string; label: string; limit: string }
> = {
  AGENT: {
    name: "Maya Patel",
    initials: "MP",
    label: "Agent",
    limit: "Refunds up to $200.00",
  },
  SUPERVISOR: {
    name: "Daniel Brooks",
    initials: "DB",
    label: "Supervisor",
    limit: "No refund limit · approves queue",
  },
};

function ActiveNavList({ onNavigate }: { onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} onNavigate={onNavigate} />;
}

function NavList({
  pathname,
  onNavigate,
}: {
  pathname: string | null;
  onNavigate?: () => void;
}) {
  const pending = usePendingRefunds();
  const pendingCount = pending.data?.total ?? 0;
  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{ px: 1.5, py: 2, flexGrow: 1, overflowY: "auto" }}
    >
      {NAV.map((group) => (
        <Box key={group.section} sx={{ mb: 2 }}>
          <Typography
            variant="overline"
            color="text.secondary"
            component="h2"
            sx={{ display: "block", px: 1.5, mb: 0.5 }}
          >
            {group.section}
          </Typography>
          <List disablePadding>
            {group.items.map((item) => {
              const active =
                pathname !== null &&
                (item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href));
              const showBadge = item.badge === "pending" && pendingCount > 0;
              return (
                <ListItemButton
                  key={item.href}
                  component={Link}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={
                    showBadge
                      ? `${item.label}, ${pendingCount} awaiting approval`
                      : undefined
                  }
                  sx={(t) => ({
                    borderRadius: 1,
                    mb: 0.25,
                    minHeight: 40,
                    px: 1.5,
                    color: active ? "primary.main" : "text.primary",
                    bgcolor: active
                      ? alpha(
                          t.palette.primary.main,
                          t.palette.mode === "light" ? 0.08 : 0.16,
                        )
                      : "transparent",
                    "&:hover": {
                      bgcolor: active
                        ? alpha(
                            t.palette.primary.main,
                            t.palette.mode === "light" ? 0.12 : 0.22,
                          )
                        : "action.hover",
                    },
                  })}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 32,
                      color: active ? "primary.main" : "text.secondary",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: {
                        sx: { fontSize: 14, fontWeight: active ? 600 : 400 },
                      },
                    }}
                  />
                  {showBadge ? (
                    <Box
                      component="span"
                      aria-hidden
                      sx={{
                        minWidth: 22,
                        height: 20,
                        px: 0.75,
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 600,
                        display: "grid",
                        placeItems: "center",
                        bgcolor: "status.warning.bg",
                        color: "status.warning.text",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {pendingCount}
                    </Box>
                  ) : null}
                </ListItemButton>
              );
            })}
          </List>
        </Box>
      ))}
    </Box>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { role } = useDemoSession();
  const user = USERS[role];

  return (
    <Stack sx={{ height: "100%" }}>
      <Stack
        component={Link}
        href="/"
        onClick={onNavigate}
        direction="row"
        spacing={1.5}
        aria-label="OpsDesk home"
        sx={{
          alignItems: "center",
          px: 2.5,
          height: APPBAR_HEIGHT,
          flexShrink: 0,
          borderBottom: 1,
          borderColor: "divider",
          color: "text.primary",
          textDecoration: "none",
        }}
      >
        <LogoMark />
        <Box sx={{ lineHeight: 1 }}>
          <Typography
            sx={{ fontSize: 15, fontWeight: 700, lineHeight: "18px" }}
          >
            OpsDesk
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Order &amp; Refund Ops
          </Typography>
        </Box>
      </Stack>

      <Suspense fallback={<NavList pathname={null} />}>
        <ActiveNavList onNavigate={onNavigate} />
      </Suspense>

      <Box sx={{ p: 1.5, borderTop: 1, borderColor: "divider" }}>
        <Stack
          direction="row"
          spacing={1.25}
          sx={{
            alignItems: "center",
            p: 1.25,
            borderRadius: 1,
            bgcolor: "action.hover",
          }}
        >
          <ShieldOutlined fontSize="small" sx={{ color: "text.secondary" }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {user.label} permissions
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user.limit}
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
}

function SearchBox() {
  const pathname = usePathname();
  const urlQuery = useSearchParams().get("q") ?? "";
  const initial = pathname === "/" ? urlQuery : "";
  // Remount when ?q= or the page changes so the box matches the URL (e.g. after "Clear filters" or Back)
  return <SearchBoxInner key={`${pathname}?${initial}`} initial={initial} />;
}

function SearchBoxInner({ initial }: { initial: string }) {
  const router = useRouter();
  const [search, setSearch] = useState(initial);

  const runSearch = (value: string) => {
    const v = value.trim();
    router.push(v ? `/?q=${encodeURIComponent(v)}` : "/");
  };

  return (
    <SearchField
      value={search}
      onChange={setSearch}
      onSubmit={() => runSearch(search)}
      onClear={() => {
        setSearch("");
        runSearch("");
      }}
    />
  );
}

function SearchField({
  value,
  onChange,
  onSubmit,
  onClear,
}: {
  value: string;
  onChange?: (v: string) => void;
  onSubmit?: () => void;
  onClear?: () => void;
}) {
  return (
    <Box
      component="form"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      sx={{
        order: { xs: 10, sm: 0 },
        width: { xs: "100%", sm: 400 },
        maxWidth: { sm: "40%" },
        flexShrink: 1,
        minWidth: 0,
      }}
    >
      <TextField
        fullWidth
        placeholder="Search orders, order #, or customers…"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) onClear?.();
        }}
        slotProps={{
          htmlInput: { "aria-label": "Search orders or customers" },
          input: {
            sx: { bgcolor: "background.default" },
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: value ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  edge="end"
                  aria-label="Clear search"
                  onClick={onClear}
                >
                  <CloseRounded fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : undefined,
          },
        }}
      />
    </Box>
  );
}

const OTHER: Record<Role, Role> = { AGENT: "SUPERVISOR", SUPERVISOR: "AGENT" };

/** Avatar button in the App Bar: who is signed in, switch account, sign out. */
function UserMenu({ onSwitch, busy }: { onSwitch: (r: Role) => void; busy: boolean }) {
  const { user, role, signOut } = useDemoSession();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const fallback = USERS[role];
  const name = user?.name ?? fallback.name;
  const other = USERS[OTHER[role]];
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2);

  return (
    <>
      <ButtonBase
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={anchor ? "true" : undefined}
        aria-label={`Account menu for ${name}`}
        sx={{ borderRadius: 2, px: 0.75, py: 0.5, gap: 1, "&:hover": { bgcolor: "action.hover" } }}
      >
        <Avatar sx={{ width: 32, height: 32, fontSize: 12, fontWeight: 600, bgcolor: "status.primary.bg", color: "status.primary.text" }}>
          {initials}
        </Avatar>
        <Box sx={{ lineHeight: 1, display: { xs: "none", sm: "block" }, textAlign: "left" }}>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>{name}</Typography>
          <Typography variant="caption" color="text.secondary">{fallback.label}</Typography>
        </Box>
        <KeyboardArrowDownRounded fontSize="small" sx={{ color: "text.secondary", display: { xs: "none", sm: "block" } }} />
      </ButtonBase>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { variant: "outlined", sx: { mt: 1, width: 300, borderRadius: 3, boxShadow: 3 } } }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 2, py: 1.5 }}>
          <Avatar sx={{ width: 40, height: 40, fontSize: 14, fontWeight: 600, bgcolor: "status.primary.bg", color: "status.primary.text" }}>
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>{name}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap component="div">{user?.email ?? ""}</Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 2, py: 1, bgcolor: "action.hover" }}>
          <ShieldOutlined sx={{ fontSize: 16, color: "text.secondary" }} />
          <Typography variant="caption" color="text.secondary">{fallback.label} · {fallback.limit}</Typography>
        </Stack>
        <Divider sx={{ my: "0 !important" }} />
        <MenuItem disabled={busy} onClick={() => { setAnchor(null); onSwitch(OTHER[role]); }} sx={{ py: 1.25 }}>
          <ListItemIcon><SwapHorizRounded fontSize="small" /></ListItemIcon>
          Switch to {other.name} ({other.label})
        </MenuItem>
        <MenuItem onClick={() => { setAnchor(null); void signOut(); }} sx={{ py: 1.25 }}>
          <ListItemIcon><LogoutRounded fontSize="small" /></ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>
    </>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { role, switchTo, mode, toggleMode } = useDemoSession();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  // Switching role signs in as the other demo account: a real new session, not a client-side flag.
  const switchRole = async (next: Role) => {
    if (next === role || switching) return;
    setSwitching(true);
    try {
      await switchTo(next);
      toast(`Signed in as ${USERS[next].name} (${USERS[next].label})`, "info");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't switch account", "error");
    } finally {
      setSwitching(false);
    }
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
            borderRight: 1,
            borderColor: "divider",
          },
        }}
      >
        <SidebarContent />
      </Drawer>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
          },
        }}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Toolbar
            sx={{
              minHeight: `${APPBAR_HEIGHT}px !important`,
              gap: { xs: 1, sm: 2 },
              px: { xs: 1.5, md: 3 },
              flexWrap: { xs: "wrap", sm: "nowrap" },
              rowGap: 0,
              pb: { xs: 1, sm: 0 },
            }}
          >
            <IconButton
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              edge="start"
              sx={{ display: { md: "none" } }}
            >
              <MenuRounded />
            </IconButton>
            <Suspense fallback={<SearchField value="" />}>
              <SearchBox />
            </Suspense>
            <Box sx={{ flexGrow: 1 }} />
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography
                variant="caption"
                color="text.secondary"
                id="role-label"
                sx={{ display: { xs: "none", lg: "block" } }}
              >
                Viewing as
              </Typography>
              <ToggleButtonGroup
                size="small"
                exclusive
                color="primary"
                value={role}
                aria-label="Viewing as"
                disabled={switching}
                onChange={(_, value: Role | null) => value && void switchRole(value)}
                sx={{
                  "& .MuiToggleButton-root": { px: 1.5, py: 0.5, height: 32 },
                }}
              >
                <ToggleButton value="AGENT">Agent</ToggleButton>
                <ToggleButton value="SUPERVISOR">Supervisor</ToggleButton>
              </ToggleButtonGroup>
            </Stack>
            <Tooltip
              title={
                mode === "light"
                  ? "Switch to dark mode"
                  : "Switch to light mode"
              }
            >
              <IconButton
                onClick={toggleMode}
                aria-label={
                  mode === "light"
                    ? "Switch to dark mode"
                    : "Switch to light mode"
                }
              >
                {mode === "light" ? (
                  <DarkModeOutlined fontSize="small" />
                ) : (
                  <LightModeOutlined fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            <UserMenu onSwitch={(r) => void switchRole(r)} busy={switching} />
          </Toolbar>
        </AppBar>
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 3 },
            minWidth: 0,
            maxWidth: 1600,
            width: "100%",
            mx: "auto",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
