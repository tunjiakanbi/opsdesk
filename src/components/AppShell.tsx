"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import { useDemoSession } from "@/components/Providers";
import type { Role } from "@/lib/api";

export const SIDEBAR_WIDTH = 240;
export const APPBAR_HEIGHT = 56;

const NAV = [
  { href: "/", label: "Orders", icon: <ReceiptLongOutlined fontSize="small" /> },
  { href: "/refunds", label: "Refunds Queue", icon: <UndoOutlined fontSize="small" /> },
  { href: "/customers", label: "Customers", icon: <PeopleOutline fontSize="small" /> },
  { href: "/reports", label: "Reports & Audit Log", icon: <AssessmentOutlined fontSize="small" /> },
];

const USERS: Record<Role, { name: string; initials: string; label: string }> = {
  AGENT: { name: "Maya Patel", initials: "MP", label: "Agent" },
  SUPERVISOR: { name: "Daniel Brooks", initials: "DB", label: "Supervisor" },
};

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, setRole, mode, toggleMode } = useDemoSession();
  const [search, setSearch] = useState("");
  const user = USERS[role];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH, boxSizing: "border-box", borderRight: 1, borderColor: "divider" },
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 2.5, height: APPBAR_HEIGHT, borderBottom: 1, borderColor: "divider" }}>
          <Avatar variant="rounded" sx={{ width: 28, height: 28, bgcolor: "primary.main", color: "primary.contrastText", fontSize: 14, fontWeight: 700 }}>
            O
          </Avatar>
          <Typography variant="h3" component="span">OpsDesk</Typography>
        </Stack>
        <List component="nav" aria-label="Main" sx={{ px: 1, py: 1.5 }}>
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                selected={active}
                aria-current={active ? "page" : undefined}
                sx={{ borderRadius: 1, mb: 0.5, minHeight: 40, "&.Mui-selected": { color: "primary.main" } }}
              >
                <ListItemIcon sx={{ minWidth: 32, color: active ? "primary.main" : "text.secondary" }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontSize: 14, fontWeight: active ? 500 : 400 } } }} />
              </ListItemButton>
            );
          })}
        </List>
        <Box sx={{ mt: "auto", px: 2.5, py: 2 }}>
          <Typography variant="caption" color="text.secondary">OpsDesk · demo build</Typography>
        </Box>
      </Drawer>

      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "background.paper" }}>
          <Toolbar sx={{ minHeight: `${APPBAR_HEIGHT}px !important`, gap: 2, px: { xs: 2, md: 3 } }}>
            <Box
              component="form"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                router.push(search.trim() ? `/?q=${encodeURIComponent(search.trim())}` : "/");
              }}
              sx={{ width: 360, maxWidth: "40%" }}
            >
              <TextField
                fullWidth
                placeholder="Search orders or customers…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  htmlInput: { "aria-label": "Search orders or customers" },
                  input: { startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment> },
                }}
              />
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Typography variant="caption" color="text.secondary" id="role-label">Viewing as</Typography>
              <ToggleButtonGroup
                size="small"
                exclusive
                color="primary"
                value={role}
                aria-labelledby="role-label"
                onChange={(_, value: Role | null) => value && setRole(value)}
              >
                <ToggleButton value="AGENT" sx={{ px: 1.5, py: 0.5 }}>Agent</ToggleButton>
                <ToggleButton value="SUPERVISOR" sx={{ px: 1.5, py: 0.5 }}>Supervisor</ToggleButton>
              </ToggleButtonGroup>
            </Stack>
            <Tooltip title={mode === "light" ? "Switch to dark mode" : "Switch to light mode"}>
              <IconButton onClick={toggleMode} aria-label={mode === "light" ? "Switch to dark mode" : "Switch to light mode"}>
                {mode === "light" ? <DarkModeOutlined fontSize="small" /> : <LightModeOutlined fontSize="small" />}
              </IconButton>
            </Tooltip>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Avatar sx={{ width: 28, height: 28, fontSize: 12, fontWeight: 500, bgcolor: "status.primary.bg", color: "status.primary.text" }}>
                {user.initials}
              </Avatar>
              <Box sx={{ lineHeight: 1 }}>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary">{user.label}</Typography>
              </Box>
            </Stack>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minWidth: 0 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
