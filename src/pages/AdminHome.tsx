import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AccessTime,
  Add,
  CalendarMonth,
  Cancel,
  CheckCircle,
  Dashboard,
  Delete,
  DoneAll,
  Edit,
  MedicalServices,
  Schedule,
} from "@mui/icons-material";
import DashboardLayout, { type NavItem } from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import {
  AVAILABLE_TIME_SLOTS,
  getTodayISO,
  INITIAL_APPOINTMENTS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PROFESSIONALS,
  INITIAL_SCHEDULES,
} from "../data/mockData";
import {
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
  DAYS_OF_WEEK,
  type Appointment,
  type AppointmentStatus,
  type DayOfWeek,
  type Professional,
  type ScheduleSlot,
} from "../types/domain";

const ORG_ID = INITIAL_ORGANIZATIONS[0].id;
const ORG_NAME = INITIAL_ORGANIZATIONS[0].name;

const menuItems: NavItem[] = [
  { id: "overview", label: "Resumen", icon: <Dashboard /> },
  { id: "professionals", label: "Profesionales", icon: <MedicalServices /> },
  { id: "schedules", label: "Horarios", icon: <Schedule /> },
  { id: "appointments", label: "Turnos", icon: <CalendarMonth /> },
];

export default function AdminHome() {
  const [activeSection, setActiveSection] = useState("overview");
  const [professionals, setProfessionals] = useState<Professional[]>(() =>
    INITIAL_PROFESSIONALS.filter((p) => p.organizationId === ORG_ID)
  );
  const [schedules, setSchedules] = useState<ScheduleSlot[]>(INITIAL_SCHEDULES);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    INITIAL_APPOINTMENTS.filter((a) => a.organizationId === ORG_ID)
  );

  // Filtros de turnos
  const [statusFilter, setStatusFilter] = useState<"ALL" | AppointmentStatus>(
    "ALL"
  );
  const [profFilter, setProfFilter] = useState<string>("ALL");

  // Modal Profesional
  const [profDialogOpen, setProfDialogOpen] = useState(false);
  const [editingProf, setEditingProf] = useState<Professional | null>(null);
  const [profForm, setProfForm] = useState({
    fullName: "",
    specialty: "",
    email: "",
    phone: "",
    licenseNumber: "",
    active: true,
  });

  // Modal Horario
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    professionalId: "",
    dayOfWeek: "Lunes" as DayOfWeek,
    startTime: "08:00",
    endTime: "12:00",
    slotDurationMinutes: 30,
  });

  // Modal Turno
  const [aptDialogOpen, setAptDialogOpen] = useState(false);
  const [aptForm, setAptForm] = useState({
    professionalId: "",
    patientName: "",
    date: getTodayISO(),
    time: "09:00",
    reason: "",
  });

  const [snackbar, setSnackbar] = useState<string | null>(null);

  const today = getTodayISO();
  const activeProfessionals = professionals.filter((p) => p.active);
  const orgSchedules = useMemo(
    () =>
      schedules.filter((s) =>
        professionals.some((p) => p.id === s.professionalId)
      ),
    [schedules, professionals]
  );

  const todayAppointments = appointments.filter((a) => a.date === today);
  const pendingCount = appointments.filter(
    (a) => a.status === "PENDIENTE"
  ).length;

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const matchesStatus =
        statusFilter === "ALL" || apt.status === statusFilter;
      const matchesProf =
        profFilter === "ALL" || apt.professionalId === profFilter;
      return matchesStatus && matchesProf;
    });
  }, [appointments, statusFilter, profFilter]);

  const getProfessionalName = (id: string) =>
    professionals.find((p) => p.id === id)?.fullName ?? "Profesional";

  // CRUD Profesionales
  const openCreateProf = () => {
    setEditingProf(null);
    setProfForm({
      fullName: "",
      specialty: "",
      email: "",
      phone: "",
      licenseNumber: "",
      active: true,
    });
    setProfDialogOpen(true);
  };

  const openEditProf = (prof: Professional) => {
    setEditingProf(prof);
    setProfForm({
      fullName: prof.fullName,
      specialty: prof.specialty,
      email: prof.email,
      phone: prof.phone,
      licenseNumber: prof.licenseNumber,
      active: prof.active,
    });
    setProfDialogOpen(true);
  };

  const handleSaveProfessional = () => {
    if (!profForm.fullName.trim() || !profForm.specialty.trim()) return;

    if (editingProf) {
      setProfessionals((prev) =>
        prev.map((p) => (p.id === editingProf.id ? { ...p, ...profForm } : p))
      );
      setSnackbar(`Profesional "${profForm.fullName}" actualizado.`);
    } else {
      const newProf: Professional = {
        id: `prof-${Date.now()}`,
        organizationId: ORG_ID,
        ...profForm,
      };
      setProfessionals((prev) => [newProf, ...prev]);
      setSnackbar(`Profesional "${profForm.fullName}" agregado.`);
    }
    setProfDialogOpen(false);
  };

  const handleDeleteProf = (prof: Professional) => {
    setProfessionals((prev) => prev.filter((p) => p.id !== prof.id));
    setSchedules((prev) => prev.filter((s) => s.professionalId !== prof.id));
    setSnackbar(`Profesional "${prof.fullName}" eliminado.`);
  };

  // Horarios
  const openAddSchedule = () => {
    setScheduleForm({
      professionalId: activeProfessionals[0]?.id ?? "",
      dayOfWeek: "Lunes",
      startTime: "08:00",
      endTime: "12:00",
      slotDurationMinutes: 30,
    });
    setScheduleDialogOpen(true);
  };

  const handleSaveSchedule = () => {
    if (!scheduleForm.professionalId) return;
    const newSlot: ScheduleSlot = {
      id: `sch-${Date.now()}`,
      ...scheduleForm,
      active: true,
    };
    setSchedules((prev) => [...prev, newSlot]);
    setScheduleDialogOpen(false);
    setSnackbar("Franja horaria agregada.");
  };

  const handleToggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
    setSnackbar("Franja horaria eliminada.");
  };

  // Turnos
  const openCreateAppointment = () => {
    setAptForm({
      professionalId: activeProfessionals[0]?.id ?? "",
      patientName: "",
      date: today,
      time: "09:00",
      reason: "",
    });
    setAptDialogOpen(true);
  };

  const handleSaveAppointment = () => {
    const prof = professionals.find((p) => p.id === aptForm.professionalId);
    if (!prof || !aptForm.patientName.trim()) return;

    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      organizationId: ORG_ID,
      organizationName: ORG_NAME,
      professionalId: prof.id,
      professionalName: prof.fullName,
      specialty: prof.specialty,
      patientName: aptForm.patientName.trim(),
      date: aptForm.date,
      time: aptForm.time,
      reason: aptForm.reason.trim() || "Consulta general",
      status: "CONFIRMADO",
    };

    setAppointments((prev) => [newApt, ...prev]);
    setAptDialogOpen(false);
    setSnackbar(`Turno agendado para ${newApt.patientName}.`);
  };

  const handleUpdateAppointmentStatus = (
    id: string,
    status: AppointmentStatus
  ) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status } : apt))
    );
    setSnackbar(`Turno marcado como ${APPOINTMENT_STATUS_LABELS[status]}.`);
  };

  const headerAction = (() => {
    if (activeSection === "professionals") {
      return (
        <Button variant="contained" startIcon={<Add />} onClick={openCreateProf}>
          Agregar profesional
        </Button>
      );
    }
    if (activeSection === "schedules") {
      return (
        <Button variant="contained" startIcon={<Add />} onClick={openAddSchedule}>
          Nuevo horario
        </Button>
      );
    }
    return (
      <Button
        variant="contained"
        startIcon={<Add />}
        onClick={openCreateAppointment}
      >
        Nuevo turno
      </Button>
    );
  })();

  const sectionTitles: Record<string, { title: string; subtitle: string }> = {
    overview: {
      title: "Panel de Administración",
      subtitle: `Resumen operativo de ${ORG_NAME}.`,
    },
    professionals: {
      title: "Profesionales a cargo",
      subtitle: "Gestioná el equipo médico, sus especialidades y estado.",
    },
    schedules: {
      title: "Horarios disponibles",
      subtitle: "Configurá días, franjas horarias y duración de cada turno.",
    },
    appointments: {
      title: "Gestión de turnos",
      subtitle: "Visualizá, confirmá, completá o cancelá turnos de la organización.",
    },
  };

  return (
    <DashboardLayout
      menuItems={menuItems}
      activeItem={activeSection}
      onSelectItem={setActiveSection}
      title={sectionTitles[activeSection].title}
      subtitle={sectionTitles[activeSection].subtitle}
      organizationLabel={ORG_NAME}
      headerAction={headerAction}
    >
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Profesionales activos"
            value={activeProfessionals.length}
            description={`${professionals.length} registrados en total`}
            icon={<MedicalServices />}
            color="#9333EA"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Franjas horarias"
            value={orgSchedules.filter((s) => s.active).length}
            description="Bloques activos esta semana"
            icon={<Schedule />}
            color="#0EA5E9"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Turnos de hoy"
            value={todayAppointments.length}
            description="Programados para la jornada"
            icon={<CalendarMonth />}
            color="#2563EB"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Pendientes"
            value={pendingCount}
            description="Turnos por confirmar"
            icon={<AccessTime />}
            color="#EA580C"
          />
        </Grid>
      </Grid>

      {activeSection === "overview" && (
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Próximos turnos
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => setActiveSection("appointments")}
                  >
                    Ver todos
                  </Button>
                </Box>
                {appointments.slice(0, 5).map((apt) => (
                  <Box
                    key={apt.id}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      py: 1.5,
                      borderBottom: "1px solid #F1F5F9",
                      "&:last-child": { borderBottom: 0 },
                    }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                        {apt.patientName} — {apt.time} hs
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {apt.professionalName} · {apt.specialty} ({apt.date})
                      </Typography>
                    </Box>
                    <Chip
                      label={APPOINTMENT_STATUS_LABELS[apt.status]}
                      color={APPOINTMENT_STATUS_COLORS[apt.status]}
                      size="small"
                    />
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, lg: 5 }}>
            <Card elevation={0} sx={{ border: "1px solid #E2E8F0", height: "100%" }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Accesos rápidos
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  <Button
                    variant="outlined"
                    startIcon={<MedicalServices />}
                    onClick={() => setActiveSection("professionals")}
                    sx={{ justifyContent: "flex-start", py: 1.2 }}
                  >
                    Gestionar profesionales ({professionals.length})
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Schedule />}
                    onClick={() => setActiveSection("schedules")}
                    sx={{ justifyContent: "flex-start", py: 1.2 }}
                  >
                    Configurar horarios disponibles ({orgSchedules.length})
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CalendarMonth />}
                    onClick={() => setActiveSection("appointments")}
                    sx={{ justifyContent: "flex-start", py: 1.2 }}
                  >
                    Administrar agenda de turnos ({appointments.length})
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {activeSection === "professionals" && (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Profesional</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Especialidad</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Matrícula</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Contacto</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">
                    Estado
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {professionals.map((prof) => (
                  <TableRow key={prof.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{prof.fullName}</TableCell>
                    <TableCell>{prof.specialty}</TableCell>
                    <TableCell>{prof.licenseNumber}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{prof.email}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {prof.phone}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={prof.active ? "Activo" : "Inactivo"}
                        color={prof.active ? "success" : "default"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Editar">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openEditProf(prof)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteProf(prof)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {activeSection === "schedules" && (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Profesional</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Día</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Horario</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Duración turno</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">
                    Disponible
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orgSchedules.map((slot) => (
                  <TableRow key={slot.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {getProfessionalName(slot.professionalId)}
                    </TableCell>
                    <TableCell>{slot.dayOfWeek}</TableCell>
                    <TableCell>
                      {slot.startTime} - {slot.endTime} hs
                    </TableCell>
                    <TableCell>{slot.slotDurationMinutes} min</TableCell>
                    <TableCell align="center">
                      <Switch
                        size="small"
                        checked={slot.active}
                        onChange={() => handleToggleSchedule(slot.id)}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Eliminar franja">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteSchedule(slot.id)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {activeSection === "appointments" && (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
          <CardContent sx={{ p: 3, pb: 2 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel id="apt-status-filter">Estado</InputLabel>
                <Select
                  labelId="apt-status-filter"
                  value={statusFilter}
                  label="Estado"
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "ALL" | AppointmentStatus)
                  }
                >
                  <MenuItem value="ALL">Todos los estados</MenuItem>
                  <MenuItem value="PENDIENTE">Pendiente</MenuItem>
                  <MenuItem value="CONFIRMADO">Confirmado</MenuItem>
                  <MenuItem value="COMPLETADO">Completado</MenuItem>
                  <MenuItem value="CANCELADO">Cancelado</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="apt-prof-filter">Profesional</InputLabel>
                <Select
                  labelId="apt-prof-filter"
                  value={profFilter}
                  label="Profesional"
                  onChange={(e) => setProfFilter(e.target.value)}
                >
                  <MenuItem value="ALL">Todos los profesionales</MenuItem>
                  {professionals.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.fullName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </CardContent>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Fecha y hora</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Paciente</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Profesional</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Motivo</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">
                    Estado
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAppointments.map((apt) => (
                  <TableRow key={apt.id} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                        {apt.date}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {apt.time} hs
                      </Typography>
                    </TableCell>
                    <TableCell>{apt.patientName}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{apt.professionalName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {apt.specialty}
                      </Typography>
                    </TableCell>
                    <TableCell>{apt.reason}</TableCell>
                    <TableCell align="center">
                      <Chip
                        label={APPOINTMENT_STATUS_LABELS[apt.status]}
                        color={APPOINTMENT_STATUS_COLORS[apt.status]}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {apt.status === "PENDIENTE" && (
                        <Tooltip title="Confirmar">
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() =>
                              handleUpdateAppointmentStatus(apt.id, "CONFIRMADO")
                            }
                          >
                            <CheckCircle fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {(apt.status === "PENDIENTE" ||
                        apt.status === "CONFIRMADO") && (
                        <>
                          <Tooltip title="Marcar completado">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() =>
                                handleUpdateAppointmentStatus(apt.id, "COMPLETADO")
                              }
                            >
                              <DoneAll fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancelar">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() =>
                                handleUpdateAppointmentStatus(apt.id, "CANCELADO")
                              }
                            >
                              <Cancel fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Dialog Profesional */}
      <Dialog
        open={profDialogOpen}
        onClose={() => setProfDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingProf ? "Editar profesional" : "Agregar profesional"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                required
                label="Nombre completo"
                value={profForm.fullName}
                onChange={(e) =>
                  setProfForm({ ...profForm, fullName: e.target.value })
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                label="Especialidad"
                value={profForm.specialty}
                onChange={(e) =>
                  setProfForm({ ...profForm, specialty: e.target.value })
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Matrícula"
                value={profForm.licenseNumber}
                onChange={(e) =>
                  setProfForm({ ...profForm, licenseNumber: e.target.value })
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Correo electrónico"
                type="email"
                value={profForm.email}
                onChange={(e) =>
                  setProfForm({ ...profForm, email: e.target.value })
                }
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Teléfono"
                value={profForm.phone}
                onChange={(e) =>
                  setProfForm({ ...profForm, phone: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setProfDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSaveProfessional}
            disabled={!profForm.fullName.trim() || !profForm.specialty.trim()}
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Horario */}
      <Dialog
        open={scheduleDialogOpen}
        onClose={() => setScheduleDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Nueva franja horaria</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 0.5 }}>
            <FormControl fullWidth>
              <InputLabel id="sch-prof-label">Profesional</InputLabel>
              <Select
                labelId="sch-prof-label"
                value={scheduleForm.professionalId}
                label="Profesional"
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    professionalId: e.target.value,
                  })
                }
              >
                {activeProfessionals.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.fullName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="sch-day-label">Día</InputLabel>
              <Select
                labelId="sch-day-label"
                value={scheduleForm.dayOfWeek}
                label="Día"
                onChange={(e) =>
                  setScheduleForm({
                    ...scheduleForm,
                    dayOfWeek: e.target.value as DayOfWeek,
                  })
                }
              >
                {DAYS_OF_WEEK.map((day) => (
                  <MenuItem key={day} value={day}>
                    {day}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  type="time"
                  label="Inicio"
                  value={scheduleForm.startTime}
                  onChange={(e) =>
                    setScheduleForm({
                      ...scheduleForm,
                      startTime: e.target.value,
                    })
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  type="time"
                  label="Fin"
                  value={scheduleForm.endTime}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, endTime: e.target.value })
                  }
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              type="number"
              label="Duración de cada turno (min)"
              value={scheduleForm.slotDurationMinutes}
              onChange={(e) =>
                setScheduleForm({
                  ...scheduleForm,
                  slotDurationMinutes: Number(e.target.value) || 30,
                })
              }
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setScheduleDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSaveSchedule}
            disabled={!scheduleForm.professionalId}
          >
            Agregar horario
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Nuevo Turno */}
      <Dialog
        open={aptDialogOpen}
        onClose={() => setAptDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Nuevo turno</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                required
                label="Nombre del paciente"
                value={aptForm.patientName}
                onChange={(e) =>
                  setAptForm({ ...aptForm, patientName: e.target.value })
                }
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel id="new-apt-prof">Profesional</InputLabel>
                <Select
                  labelId="new-apt-prof"
                  value={aptForm.professionalId}
                  label="Profesional"
                  onChange={(e) =>
                    setAptForm({ ...aptForm, professionalId: e.target.value })
                  }
                >
                  {activeProfessionals.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.fullName} — {p.specialty}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="Fecha"
                value={aptForm.date}
                onChange={(e) => setAptForm({ ...aptForm, date: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="new-apt-time">Horario</InputLabel>
                <Select
                  labelId="new-apt-time"
                  value={aptForm.time}
                  label="Horario"
                  onChange={(e) =>
                    setAptForm({ ...aptForm, time: e.target.value })
                  }
                >
                  {AVAILABLE_TIME_SLOTS.map((slot) => (
                    <MenuItem key={slot} value={slot}>
                      {slot} hs
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Motivo de la consulta"
                value={aptForm.reason}
                onChange={(e) =>
                  setAptForm({ ...aptForm, reason: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAptDialogOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSaveAppointment}
            disabled={!aptForm.patientName.trim() || !aptForm.professionalId}
          >
            Agendar turno
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={3000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar(null)}
          severity="success"
          variant="filled"
        >
          {snackbar}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}
