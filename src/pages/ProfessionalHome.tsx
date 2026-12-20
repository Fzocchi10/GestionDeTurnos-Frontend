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
  CalendarMonth,
  Cancel,
  CheckCircle,
  DoneAll,
  EventNote,
  NoteAlt,
  Schedule,
} from "@mui/icons-material";
import DashboardLayout, { type NavItem } from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthProvider";
import {
  getTodayISO,
  INITIAL_APPOINTMENTS,
  INITIAL_PROFESSIONALS,
  INITIAL_SCHEDULES,
} from "../data/mockData";
import {
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
  type Appointment,
  type AppointmentStatus,
} from "../types/domain";

const menuItems: NavItem[] = [
  { id: "agenda", label: "Mi agenda", icon: <EventNote /> },
  { id: "appointments", label: "Mis turnos", icon: <CalendarMonth /> },
  { id: "availability", label: "Mi disponibilidad", icon: <Schedule /> },
];

export default function ProfessionalHome() {
  const { user } = useAuth();

  // En producción se filtrará por user.id desde la API del backend.
  const currentProfessional = useMemo(() => {
    const matched = INITIAL_PROFESSIONALS.find(
      (p) => p.id === user?.id || p.email.toLowerCase() === user?.username?.toLowerCase()
    );
    return matched ?? INITIAL_PROFESSIONALS[0];
  }, [user?.id, user?.username]);

  const [activeSection, setActiveSection] = useState("agenda");
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [statusFilter, setStatusFilter] = useState<"ALL" | AppointmentStatus>(
    "ALL"
  );

  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    INITIAL_APPOINTMENTS.filter(
      (apt) => apt.professionalId === currentProfessional.id
    )
  );

  const mySchedules = useMemo(
    () =>
      INITIAL_SCHEDULES.filter(
        (s) => s.professionalId === currentProfessional.id
      ),
    [currentProfessional.id]
  );

  const [noteDialogApt, setNoteDialogApt] = useState<Appointment | null>(null);
  const [noteText, setNoteText] = useState("");
  const [snackbar, setSnackbar] = useState<string | null>(null);

  const today = getTodayISO();
  const todayAppointments = appointments.filter((a) => a.date === today);
  const confirmedCount = appointments.filter(
    (a) => a.status === "CONFIRMADO"
  ).length;
  const pendingCount = appointments.filter(
    (a) => a.status === "PENDIENTE"
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === "COMPLETADO"
  ).length;

  const agendaAppointments = useMemo(
    () =>
      appointments
        .filter((apt) => apt.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [appointments, selectedDate]
  );

  const filteredAppointments = useMemo(
    () =>
      appointments
        .filter((apt) => statusFilter === "ALL" || apt.status === statusFilter)
        .sort((a, b) =>
          `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
        ),
    [appointments, statusFilter]
  );

  const handleStatusChange = (id: string, status: AppointmentStatus) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status } : apt))
    );
    setSnackbar(`Turno actualizado a ${APPOINTMENT_STATUS_LABELS[status]}.`);
  };

  const openNoteDialog = (apt: Appointment) => {
    setNoteDialogApt(apt);
    setNoteText(apt.notes ?? "");
  };

  const handleSaveNote = () => {
    if (!noteDialogApt) return;
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === noteDialogApt.id ? { ...apt, notes: noteText.trim() } : apt
      )
    );
    setNoteDialogApt(null);
    setSnackbar("Notas del turno guardadas.");
  };

  const sectionHeaders: Record<string, { title: string; subtitle: string }> = {
    agenda: {
      title: "Mi agenda",
      subtitle: `${currentProfessional.fullName} · ${currentProfessional.specialty}. Solo visualizás tus propios turnos.`,
    },
    appointments: {
      title: "Mis turnos",
      subtitle: "Confirmá, completá, cancelá o agregá notas a tus turnos asignados.",
    },
    availability: {
      title: "Mi disponibilidad",
      subtitle: "Franjas horarias configuradas por la administración.",
    },
  };

  return (
    <DashboardLayout
      menuItems={menuItems}
      activeItem={activeSection}
      onSelectItem={setActiveSection}
      title={sectionHeaders[activeSection].title}
      subtitle={sectionHeaders[activeSection].subtitle}
      organizationLabel={currentProfessional.specialty}
      headerAction={
        activeSection === "agenda" ? (
          <TextField
            type="date"
            size="small"
            label="Fecha de agenda"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        ) : undefined
      }
    >
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Turnos hoy"
            value={todayAppointments.length}
            description="En tu agenda del día"
            icon={<CalendarMonth />}
            color="#2563EB"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Confirmados"
            value={confirmedCount}
            description="Listos para atender"
            icon={<CheckCircle />}
            color="#0EA5E9"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Pendientes"
            value={pendingCount}
            description="Requieren confirmación"
            icon={<AccessTime />}
            color="#EA580C"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Atendidos"
            value={completedCount}
            description="Turnos completados"
            icon={<DoneAll />}
            color="#16A34A"
          />
        </Grid>
      </Grid>

      {activeSection === "agenda" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {agendaAppointments.length === 0 ? (
            <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
              <CardContent sx={{ py: 6, textAlign: "center" }}>
                <EventNote color="disabled" sx={{ fontSize: 44, mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Sin turnos para el {selectedDate}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No tenés pacientes agendados en esta fecha.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            agendaAppointments.map((apt) => (
              <Card
                key={apt.id}
                elevation={0}
                sx={{
                  border: "1px solid #E2E8F0",
                  borderLeft: "4px solid",
                  borderLeftColor: `${APPOINTMENT_STATUS_COLORS[apt.status]}.main`,
                }}
              >
                <CardContent
                  sx={{
                    p: 2.5,
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    gap: 2,
                  }}
                >
                  <Box sx={{ display: "flex", gap: 2.5, alignItems: "flex-start" }}>
                    <Box
                      sx={{
                        bgcolor: "#EFF6FF",
                        color: "primary.main",
                        px: 1.5,
                        py: 1,
                        borderRadius: 2,
                        textAlign: "center",
                        minWidth: 72,
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
                        {apt.time}
                      </Typography>
                      <Typography variant="caption">hs</Typography>
                    </Box>

                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {apt.patientName}
                        </Typography>
                        <Chip
                          label={APPOINTMENT_STATUS_LABELS[apt.status]}
                          color={APPOINTMENT_STATUS_COLORS[apt.status]}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Motivo: {apt.reason}
                      </Typography>
                      {apt.notes && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.5, fontStyle: "italic" }}
                        >
                          Notas: {apt.notes}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {apt.status === "PENDIENTE" && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="info"
                        startIcon={<CheckCircle />}
                        onClick={() => handleStatusChange(apt.id, "CONFIRMADO")}
                      >
                        Confirmar
                      </Button>
                    )}
                    {(apt.status === "PENDIENTE" || apt.status === "CONFIRMADO") && (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<DoneAll />}
                          onClick={() => handleStatusChange(apt.id, "COMPLETADO")}
                        >
                          Atendido
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<Cancel />}
                          onClick={() => handleStatusChange(apt.id, "CANCELADO")}
                        >
                          Cancelar
                        </Button>
                      </>
                    )}
                    <Button
                      size="small"
                      variant="text"
                      startIcon={<NoteAlt />}
                      onClick={() => openNoteDialog(apt)}
                    >
                      Notas
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}

      {activeSection === "appointments" && (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
          <CardContent sx={{ p: 3, pb: 2 }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="prof-apt-filter">Filtrar por estado</InputLabel>
              <Select
                labelId="prof-apt-filter"
                value={statusFilter}
                label="Filtrar por estado"
                onChange={(e) =>
                  setStatusFilter(e.target.value as "ALL" | AppointmentStatus)
                }
              >
                <MenuItem value="ALL">Todos</MenuItem>
                <MenuItem value="PENDIENTE">Pendiente</MenuItem>
                <MenuItem value="CONFIRMADO">Confirmado</MenuItem>
                <MenuItem value="COMPLETADO">Completado</MenuItem>
                <MenuItem value="CANCELADO">Cancelado</MenuItem>
              </Select>
            </FormControl>
          </CardContent>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Fecha y hora</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Paciente</TableCell>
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
                      <Typography variant="body2">{apt.reason}</Typography>
                      {apt.notes && (
                        <Typography variant="caption" color="text.secondary">
                          Nota: {apt.notes}
                        </Typography>
                      )}
                    </TableCell>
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
                            onClick={() => handleStatusChange(apt.id, "CONFIRMADO")}
                          >
                            <CheckCircle fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {(apt.status === "PENDIENTE" || apt.status === "CONFIRMADO") && (
                        <>
                          <Tooltip title="Marcar atendido">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleStatusChange(apt.id, "COMPLETADO")}
                            >
                              <DoneAll fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancelar">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleStatusChange(apt.id, "CANCELADO")}
                            >
                              <Cancel fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                      <Tooltip title="Editar notas">
                        <IconButton size="small" onClick={() => openNoteDialog(apt)}>
                          <NoteAlt fontSize="small" />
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

      {activeSection === "availability" && (
        <Grid container spacing={2.5}>
          {mySchedules.map((slot) => (
            <Grid key={slot.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1.5,
                    }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {slot.dayOfWeek}
                    </Typography>
                    <Chip
                      label={slot.active ? "Activo" : "Pausado"}
                      color={slot.active ? "success" : "default"}
                      size="small"
                    />
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {slot.startTime} - {slot.endTime} hs
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Turnos de {slot.slotDurationMinutes} minutos
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Dialog Notas */}
      <Dialog
        open={Boolean(noteDialogApt)}
        onClose={() => setNoteDialogApt(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Notas del turno — {noteDialogApt?.patientName}
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Observaciones de atención"
            placeholder="Escribí indicaciones, evolución o comentarios..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setNoteDialogApt(null)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSaveNote}>
            Guardar notas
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
