import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  Avatar,
  Button,
} from "@mui/material";

import {
  Dashboard,
  CalendarMonth,
  People,
  MedicalServices,
  Settings,
  Logout,
  Add,
  AccessTime,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";

const drawerWidth = 240;

const menuItems = [
  { text: "Dashboard", icon: <Dashboard /> },
  { text: "Turnos", icon: <CalendarMonth /> },
  { text: "Pacientes", icon: <People /> },
  { text: "Médicos", icon: <MedicalServices /> },
  { text: "Configuración", icon: <Settings /> },
];

export default function Home() {
  const { user, logout } = useAuth(); // Aquí puedes usar tu hook de autenticación si es necesario
    const navigate = useNavigate();

  const stats = [
    {
      title: "Turnos de hoy",
      value: "28",
      description: "Turnos programados",
      icon: <CalendarMonth />,
      color: "#2563EB",
    },
    {
      title: "Pacientes",
      value: "156",
      description: "Registrados en el sistema",
      icon: <People />,
      color: "#16A34A",
    },
    {
      title: "Médicos",
      value: "12",
      description: "Profesionales activos",
      icon: <MedicalServices />,
      color: "#9333EA",
    },
    {
      title: "Pendientes",
      value: "5",
      description: "Turnos por confirmar",
      icon: <AccessTime />,
      color: "#EA580C",
    },
  ];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* SIDEBAR */}

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid #E2E8F0",
            bgcolor: "#FFFFFF",
          },
        }}
      >
        <Box
          sx={{
            p: 3,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <MedicalServices color="primary" sx={{ fontSize: 35 }} />

          <Typography 
            sx={{
                variant:"h6", 
                fontWeight:700
            }}>
            Clínica Salud
          </Typography>
        </Box>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ px: 3, mt: 2, mb: 1 }}
        >
          MENÚ PRINCIPAL
        </Typography>

        <List sx={{ px: 1 }}>
          {menuItems.map((item, index) => (
            <ListItemButton
              key={item.text}
              selected={index === 0}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                "&.Mui-selected": {
                  bgcolor: "#EFF6FF",
                  color: "primary.main",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: index === 0 ? "primary.main" : "text.secondary",
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.text}
              />
            </ListItemButton>
          ))}
        </List>

        <Box sx={{ flexGrow: 1 }} />

        <List sx={{ px: 1 }}>
          <ListItemButton sx={{ borderRadius: 2 }} onClick={() => {
            logout();
            navigate("/");
          }}>
            <ListItemIcon>
              <Logout />
            </ListItemIcon>
            <ListItemText primary="Cerrar sesión" />
          </ListItemButton>
        </List>
      </Drawer>

      {/* CONTENIDO PRINCIPAL */}

      <Box sx={{ flexGrow: 1, bgcolor: "#F5F7FB", minWidth: 0 }}>
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: "white",
            color: "#1E293B",
            borderBottom: "1px solid #E2E8F0",
          }}
        >
          <Toolbar sx={{ justifyContent: "flex-end" }}>
            <Box sx={{ mr: 2, textAlign: "right" }}>
              <Typography 
                sx={{
                    fontWeight:600, 
                    fontSize:14
                }}>
                Administrador
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.username || "Usuario"}
              </Typography>
            </Box>

            <Avatar sx={{ bgcolor: "primary.main" }}>A</Avatar>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2, md: 4 } }}>
          {/* ENCABEZADO */}

          <Box
            sx={{
                display:"flex",
                justifyContent:"space-between",
                alignItems:"center",
                flexWrap:"wrap",
                gap:2,
                mb:4
            }}
          >
            <Box>
                <Typography 
                    sx={{
                        variant:"h5", 
                        fontWeight:700
                    }}>
                Dashboard
              </Typography>

              <Typography 
                sx={{
                    color:"text.secondary", 
                    mt:0.5
                }}>
                Bienvenido al sistema de gestión de la clínica.
              </Typography>
            </Box>

            <Button
              variant="contained"
              startIcon={<Add />}
              sx={{ px: 2.5, py: 1.2 }}
            >
              Nuevo turno
            </Button>
          </Box>

          {/* TARJETAS DE ESTADÍSTICAS */}

          <Grid 
            container 
            sx={{
                spacing:2.5,
                mb:4
            }}>
            {stats.map((stat) => (
              <Grid 
                sx={{
                    xs:12, 
                    sm:6, 
                    lg:3
                }}>
                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #E2E8F0",
                    height: "100%",
                  }}
                >
                  <CardContent sx={{ p: 2.5 }}>
                    <Box
                        sx={{
                            display:"flex",
                            justifyContent:"space-between",
                            alignItems:"center"
                        }}
                    >
                      <Typography 
                        sx={{
                            color:"text.secondary", 
                            fontSize:14
                        }}>
                        {stat.title}
                      </Typography>

                      <Box
                        sx={{
                          bgcolor: `${stat.color}15`,
                          color: stat.color,
                          p: 1,
                          borderRadius: 2,
                          display: "flex",
                        }}
                      >
                        {stat.icon}
                      </Box>
                    </Box>

                    <Typography 
                        sx={{
                            variant:"h4", 
                            mt:2
                        }}>
                      {stat.value}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {stat.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* TABLA DE TURNOS */}

          <Card
            elevation={0}
            sx={{ border: "1px solid #E2E8F0" }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box
                sx={{
                    display:"flex",
                    justifyContent:"space-between",
                    alignItems:"center",
                    p:3
                }}
                
              >
                <Box>
                  <Typography 
                    sx={{
                        fontWeight:700, 
                        fontSize:18
                    }}>
                    Próximos turnos
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Agenda de atención del día
                  </Typography>
                </Box>

                <Button color="primary">
                  Ver todos
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}