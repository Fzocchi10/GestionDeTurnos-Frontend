import { useState, type ReactNode } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import { Logout, MedicalServices, Menu as MenuIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

export interface NavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface DashboardLayoutProps {
  menuItems: NavItem[];
  activeItem: string;
  onSelectItem: (id: string) => void;
  title: string;
  subtitle?: string;
  organizationLabel?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

const drawerWidth = 250;

export default function DashboardLayout({
  menuItems,
  activeItem,
  onSelectItem,
  title,
  subtitle,
  organizationLabel,
  headerAction,
  children,
}: DashboardLayoutProps) {
  const { user,  logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);


  const initial = (user?.username?.[0] ?? "U").toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const drawerContent = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          p: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            bgcolor: "primary.main",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <MedicalServices fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            Clínica Salud
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: "block" }}
          >
            {organizationLabel ?? "Gestión de Turnos"}
          </Typography>
        </Box>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ px: 3, mt: 1, mb: 1, fontWeight: 600, letterSpacing: 0.6 }}
      >
        MENÚ PRINCIPAL
      </Typography>

      <List sx={{ px: 1.5 }}>
        {menuItems.map((item) => {
          const isSelected = item.id === activeItem;
          return (
            <ListItemButton
              key={item.id}
              selected={isSelected}
              onClick={() => {
                onSelectItem(item.id);
                setMobileOpen(false);
              }}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                "&.Mui-selected": {
                  bgcolor: "#EFF6FF",
                  color: "primary.main",
                  "&:hover": {
                    bgcolor: "#DBEAFE",
                  },
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: isSelected ? "primary.main" : "text.secondary",
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: 14,
                      fontWeight: isSelected ? 600 : 500,
                    },
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <List sx={{ px: 1.5, pb: 2 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            color: "text.secondary",
            "&:hover": {
              bgcolor: "#FEF2F2",
              color: "error.main",
              "& .MuiListItemIcon-root": {
                color: "error.main",
              },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: "text.secondary" }}>
            <Logout />
          </ListItemIcon>
          <ListItemText
            primary="Cerrar sesión"
            slotProps={{
              primary: { sx: { fontSize: 14, fontWeight: 500 } },
            }}
          />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid #E2E8F0",
              bgcolor: "background.paper",
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid #E2E8F0",
              bgcolor: "background.paper",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "background.paper",
            color: "#1E293B",
            borderBottom: "1px solid #E2E8F0",
          }}
        >
          <Toolbar sx={{ gap: 2 }}>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="abrir menú"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>


            <Box sx={{ flexGrow: 1 }} />

            <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
              <Typography sx={{ fontWeight: 600, fontSize: 14, lineHeight: 1.2 }}>
                {user?.username || "Usuario"}
              </Typography>
            </Box>

            <Avatar sx={{ bgcolor: "primary.main", width: 36, height: 36, fontWeight: 600 }}>
              {initial}
            </Avatar>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ p: { xs: 2, sm: 3, md: 4 }, flexGrow: 1 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
              mb: 3,
            }}
          >
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, color: "#0F172A" }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            {headerAction}
          </Box>

          {children}
        </Box>
      </Box>
    </Box>
  );
}
