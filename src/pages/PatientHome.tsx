import {useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import {
  Apartment,
  ArrowBack,
  CalendarMonth,
  Cancel,
  CheckCircle,
  LocationOn,
  MedicalServices,
  Search,
} from "@mui/icons-material";
import DashboardLayout, { type NavItem } from "../components/DashboardLayout";
import { useAuth } from "../context/AuthProvider";
import {
  addDaysISO,
  AVAILABLE_TIME_SLOTS,
  INITIAL_ORGANIZATIONS,
  INITIAL_PROFESSIONALS,
} from "../data/mockData";

import {
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_LABELS,
  type Appointment,
  type Organization,
} from "../types/domain";

const menuItems: NavItem[] = [
  { id: "book", label: "Pedir turno", icon: <Apartment /> },
  { id: "my-appointments", label: "Mis turnos", icon: <CalendarMonth /> },
];

const steps = [
  "Elegir profesional",
  "Fecha y horario",
  "Confirmar solicitud",
];

export default function PatientHome() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState("book");
  const [searchOrg, setSearchOrg] = useState("");
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [step, setStep] = useState(0);
  const [selectedSpecialty, setSelectedSpecialty] = useState("ALL");
  const [selectedProfId, setSelectedProfId] = useState("");
  const [selectedDate, setSelectedDate] = useState(addDaysISO(1));
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [snackbar, setSnackbar] = useState<string | null>(null);
  const activeOrganizations = useMemo(() => {
    const query = searchOrg.trim().toLowerCase();
    return INITIAL_ORGANIZATIONS.filter((org) => {
      if (org.status !== "ACTIVE") return false;
      if (!query) return true;
      return (
        org.name.toLowerCase().includes(query) ||
        org.category.toLowerCase().includes(query) ||
        org.specialties.some((s) => s.toLowerCase().includes(query))
      );
    });
  }, [searchOrg]);
  const orgProfessionals = useMemo(() => {
    if (!selectedOrg) return [];
    return INITIAL_PROFESSIONALS.filter(
      (p) => p.organizationId === selectedOrg.id && p.active
    );
  }, [selectedOrg]);
  const availableSpecialties = useMemo(
    () => Array.from(new Set(orgProfessionals.map((p) => p.specialty))),
    [orgProfessionals]
  );

  const filteredProfessionals = useMemo(() => {
    if (selectedSpecialty === "ALL") return orgProfessionals;
    return orgProfessionals.filter((p) => p.specialty === selectedSpecialty);
  }, [orgProfessionals, selectedSpecialty]);
  const selectedProf = orgProfessionals.find((p) => p.id === selectedProfId);
  const handleEnterOrganization = (org: Organization) => {
    setSelectedOrg(org);
    setStep(0);
    setSelectedSpecialty("ALL");
    setSelectedProfId("");
    setSelectedDate(addDaysISO(1));
    setSelectedTime("");
    setReason("");
  };

  const handleLeaveOrganization = () => {
    setSelectedOrg(null);
    setStep(0);
  };
  const handleConfirmBooking = () => {
    if (!selectedOrg || !selectedProf || !selectedTime) return;
    const newAppointment: Appointment = {
      id: `apt-${Date.now()}`,
      organizationId: selectedOrg.id,
      organizationName: selectedOrg.name,
      professionalId: selectedProf.id,
      professionalName: selectedProf.fullName,
      specialty: selectedProf.specialty,
      patientName: user?.username || "Paciente",
      date: selectedDate,
      time: selectedTime,
      reason: reason.trim() || "Consulta general",
      status: "PENDIENTE",
    };
    setMyAppointments((prev) => [newAppointment, ...prev]);
    setSnackbar("¡Tu solicitud de turno fue enviada correctamente!");
    setSelectedOrg(null);
    setStep(0);
    setActiveSection("my-appointments");
  };
  const handleCancelAppointment = (id: string) => {
    setMyAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: "CANCELADO" } : apt))
    );
    setSnackbar("Turno cancelado.");
  };

    

  return (
    <DashboardLayout
      menuItems={menuItems}
      activeItem={activeSection}
      onSelectItem={setActiveSection}
      title={
        activeSection === "book"
          ? selectedOrg
            ? selectedOrg.name
            : "Elegí una organización"
          : "Mis turnos"
      }
      subtitle={
        activeSection === "book"
          ? selectedOrg
            ? "Completá los pasos para solicitar tu turno."
            : "Ingresá a una organización para consultar profesionales y pedir un turno."
          : "Revisá tus turnos solicitados y gestioná cancelaciones."
      }
      organizationLabel={selectedOrg ? selectedOrg.name : "Portal Paciente"}
      headerAction={
        activeSection === "book" && selectedOrg ? (
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handleLeaveOrganization}
          >
            Cambiar organización
          </Button>
        ) : undefined
      }
    >
      {activeSection === "book" && !selectedOrg && (
        <>
          <TextField
            fullWidth
            size="small"
            placeholder="Buscar organización por nombre, rubro o especialidad..."
            value={searchOrg}
            onChange={(e) => setSearchOrg(e.target.value)}
            sx={{ maxWidth: 460, mb: 3, bgcolor: "background.paper" }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Grid container spacing={2.5}>
            {activeOrganizations.length === 0 ? (
              <Grid size={{ xs: 12 }}>
                <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
                  <CardContent sx={{ py: 5, textAlign: "center" }}>
                    <Typography color="text.secondary">
                      No hay organizaciones disponibles para esa búsqueda.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ) : (
              activeOrganizations.map((org) => (
                <Grid key={org.id} size={{ xs: 12, md: 6 }}>
                  <Card
                    elevation={0}
                    sx={{
                      border: "1px solid #E2E8F0",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      transition: "border-color 0.2s, box-shadow 0.2s",
                      "&:hover": {
                        borderColor: "primary.main",
                        boxShadow: "0 4px 16px rgba(37, 99, 235, 0.08)",
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3, flexGrow: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          mb: 1.5,
                        }}
                      >
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 2,
                            bgcolor: "#EFF6FF",
                            color: "primary.main",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Apartment />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {org.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {org.category}
                          </Typography>
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          color: "text.secondary",
                          mb: 2,
                        }}
                      >
                        <LocationOn fontSize="small" />
                        <Typography variant="body2">{org.address}</Typography>
                      </Box>

                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mb: 3 }}>
                        {org.specialties.map((spec) => (
                          <Chip
                            key={spec}
                            label={spec}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>

                      <Button
                        variant="contained"
                        fullWidth
                        onClick={() => handleEnterOrganization(org)}
                      >
                        Ingresar y pedir turno
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            )}
          </Grid>
        </>
      )}

      {activeSection === "book" && selectedOrg && (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0", maxWidth: 820 }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Stepper activeStep={step} alternativeLabel sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {step === 0 && (
              <Box>
                <FormControl size="small" sx={{ minWidth: 240, mb: 3 }}>
                  <InputLabel id="patient-spec-filter">Especialidad</InputLabel>
                  <Select
                    labelId="patient-spec-filter"
                    value={selectedSpecialty}
                    label="Especialidad"
                    onChange={(e) => {
                      setSelectedSpecialty(e.target.value);
                      setSelectedProfId("");
                    }}
                  >
                    <MenuItem value="ALL">Todas las especialidades</MenuItem>
                    {availableSpecialties.map((spec) => (
                      <MenuItem key={spec} value={spec}>
                        {spec}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Grid container spacing={2}>
                  {filteredProfessionals.map((prof) => {
                    const isSelected = prof.id === selectedProfId;
                    return (
                      <Grid key={prof.id} size={{ xs: 12, sm: 6 }}>
                        <Card
                          variant="outlined"
                          onClick={() => setSelectedProfId(prof.id)}
                          sx={{
                            cursor: "pointer",
                            borderColor: isSelected ? "primary.main" : "#E2E8F0",
                            bgcolor: isSelected ? "#EFF6FF" : "background.paper",
                            borderWidth: isSelected ? 2 : 1,
                          }}
                        >
                          <CardContent
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 2,
                              p: 2,
                            }}
                          >
                            <MedicalServices
                              color={isSelected ? "primary" : "action"}
                            />
                            <Box sx={{ flexGrow: 1 }}>
                              <Typography sx={{ fontWeight: 600 }}>
                                {prof.fullName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {prof.specialty} · {prof.licenseNumber}
                              </Typography>
                            </Box>
                            {isSelected && <CheckCircle color="primary" />}
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>

                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
                  <Button
                    variant="contained"
                    disabled={!selectedProfId}
                    onClick={() => setStep(1)}
                  >
                    Siguiente
                  </Button>
                </Box>
              </Box>
            )}

            {step === 1 && (
              <Box>
                <TextField
                  type="date"
                  label="Fecha del turno"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ mb: 3, minWidth: 240 }}
                />

                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
                  Horarios disponibles
                </Typography>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
                  {AVAILABLE_TIME_SLOTS.map((slot) => {
                    const isSelected = slot === selectedTime;
                    return (
                      <Button
                        key={slot}
                        variant={isSelected ? "contained" : "outlined"}
                        onClick={() => setSelectedTime(slot)}
                        sx={{ minWidth: 92 }}
                      >
                        {slot} hs
                      </Button>
                    );
                  })}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 4,
                  }}
                >
                  <Button onClick={() => setStep(0)}>Volver</Button>
                  <Button
                    variant="contained"
                    disabled={!selectedDate || !selectedTime}
                    onClick={() => setStep(2)}
                  >
                    Siguiente
                  </Button>
                </Box>
              </Box>
            )}

            {step === 2 && (
              <Box>
                <Box
                  sx={{
                    bgcolor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    borderRadius: 2,
                    p: 2.5,
                    mb: 3,
                  }}
                >
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Resumen de tu solicitud
                  </Typography>
                  <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                    {selectedOrg.name}
                  </Typography>
                  <Typography variant="body2">
                    Profesional: <strong>{selectedProf?.fullName}</strong> (
                    {selectedProf?.specialty})
                  </Typography>
                  <Typography variant="body2">
                    Fecha y hora: <strong>{selectedDate}</strong> a las{" "}
                    <strong>{selectedTime} hs</strong>
                  </Typography>
                </Box>

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Motivo de la consulta (opcional)"
                  placeholder="Describí brevemente el motivo de tu turno..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mt: 4,
                  }}
                >
                  <Button onClick={() => setStep(1)}>Volver</Button>
                  <Button
                    variant="contained"
                    startIcon={<CheckCircle />}
                    onClick={handleConfirmBooking}
                  >
                    Confirmar turno
                  </Button>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {activeSection === "my-appointments" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {myAppointments.length === 0 ? (
            <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
              <CardContent sx={{ py: 6, textAlign: "center" }}>
                <CalendarMonth color="disabled" sx={{ fontSize: 44, mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Todavía no tenés turnos solicitados
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Elegí una organización para reservar tu próximo turno.
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => setActiveSection("book")}
                >
                  Pedir un turno
                </Button>
              </CardContent>
            </Card>
          ) : (
            myAppointments.map((apt) => (
              <Card key={apt.id} elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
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
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "wrap",
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {apt.organizationName}
                      </Typography>
                      <Chip
                        label={APPOINTMENT_STATUS_LABELS[apt.status]}
                        color={APPOINTMENT_STATUS_COLORS[apt.status]}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {apt.professionalName} · {apt.specialty}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {apt.date} a las {apt.time} hs — {apt.reason}
                    </Typography>
                  </Box>

                  {(apt.status === "PENDIENTE" || apt.status === "CONFIRMADO") && (
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      startIcon={<Cancel />}
                      onClick={() => handleCancelAppointment(apt.id)}
                    >
                      Cancelar turno
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      )}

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
