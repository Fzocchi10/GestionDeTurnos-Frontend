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
  InputAdornment,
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
  Add,
  Apartment,
  CalendarMonth,
  CheckCircle,
  Dashboard,
  Delete,
  Edit,
  MedicalServices,
  Search,
} from "@mui/icons-material";
import DashboardLayout, { type NavItem } from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import { INITIAL_ORGANIZATIONS } from "../data/mockData";
import type { Organization } from "../types/domain";

const menuItems: NavItem[] = [
  { id: "overview", label: "Resumen global", icon: <Dashboard /> },
  { id: "organizations", label: "Organizaciones", icon: <Apartment /> },
];

interface OrgFormState {
  name: string;
  category: string;
  address: string;
  phone: string;
  email: string;
  status: "ACTIVE" | "INACTIVE";
  specialtiesText: string;
}

const emptyForm: OrgFormState = {
  name: "",
  category: "",
  address: "",
  phone: "",
  email: "",
  status: "ACTIVE",
  specialtiesText: "",
};

export default function SuperAdminHome() {
  const [activeSection, setActiveSection] = useState("organizations");
  const [organizations, setOrganizations] = useState<Organization[]>(
    INITIAL_ORGANIZATIONS
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">(
    "ALL"
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [form, setForm] = useState<OrgFormState>(emptyForm);

  const [orgToDelete, setOrgToDelete] = useState<Organization | null>(null);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  const filteredOrgs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return organizations.filter((org) => {
      const matchesStatus =
        statusFilter === "ALL" || org.status === statusFilter;
      const matchesQuery =
        !query ||
        org.name.toLowerCase().includes(query) ||
        org.category.toLowerCase().includes(query) ||
        org.email.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [organizations, search, statusFilter]);

  const activeCount = organizations.filter((o) => o.status === "ACTIVE").length;
  const totalProfessionals = organizations.reduce(
    (sum, o) => sum + o.professionalsCount,
    0
  );
  const totalAppointmentsToday = organizations.reduce(
    (sum, o) => sum + o.appointmentsToday,
    0
  );

  const openCreateDialog = () => {
    setEditingOrg(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEditDialog = (org: Organization) => {
    setEditingOrg(org);
    setForm({
      name: org.name,
      category: org.category,
      address: org.address,
      phone: org.phone,
      email: org.email,
      status: org.status,
      specialtiesText: org.specialties.join(", "),
    });
    setFormOpen(true);
  };

  const handleSaveOrganization = () => {
    const trimmedName = form.name.trim();
    if (!trimmedName) return;

    const specialties = form.specialtiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingOrg) {
      setOrganizations((prev) =>
        prev.map((org) =>
          org.id === editingOrg.id
            ? {
                ...org,
                name: trimmedName,
                category: form.category.trim() || "General",
                address: form.address.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                status: form.status,
                specialties: specialties.length > 0 ? specialties : org.specialties,
              }
            : org
        )
      );
      setSnackbar(`Organización "${trimmedName}" actualizada.`);
    } else {
      const newOrg: Organization = {
        id: `org-${Date.now()}`,
        name: trimmedName,
        category: form.category.trim() || "General",
        address: form.address.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        status: form.status,
        professionalsCount: 0,
        appointmentsToday: 0,
        specialties: specialties.length > 0 ? specialties : ["Atención General"],
      };
      setOrganizations((prev) => [newOrg, ...prev]);
      setSnackbar(`Organización "${trimmedName}" creada correctamente.`);
    }

    setFormOpen(false);
    setEditingOrg(null);
    setForm(emptyForm);
  };

  const handleToggleStatus = (org: Organization) => {
    const nextStatus = org.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setOrganizations((prev) =>
      prev.map((item) =>
        item.id === org.id ? { ...item, status: nextStatus } : item
      )
    );
    setSnackbar(
      `"${org.name}" ahora está ${nextStatus === "ACTIVE" ? "activa" : "inactiva"}.`
    );
  };

  const handleConfirmDelete = () => {
    if (!orgToDelete) return;
    setOrganizations((prev) => prev.filter((item) => item.id !== orgToDelete.id));
    setSnackbar(`Organización "${orgToDelete.name}" eliminada.`);
    setOrgToDelete(null);
  };

  return (
    <DashboardLayout
      menuItems={menuItems}
      activeItem={activeSection}
      onSelectItem={setActiveSection}
      title={
        activeSection === "overview"
          ? "Panel Super Administrador"
          : "Gestión de Organizaciones"
      }
      subtitle="Administrá el total de organizaciones registradas en la plataforma."
      organizationLabel="Panel Global"
      headerAction={
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={openCreateDialog}
          sx={{ px: 2.5, py: 1.1 }}
        >
          Nueva organización
        </Button>
      }
    >
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Total organizaciones"
            value={organizations.length}
            description="Registradas en el sistema"
            icon={<Apartment />}
            color="#2563EB"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Activas"
            value={activeCount}
            description={`${organizations.length - activeCount} inactivas`}
            icon={<CheckCircle />}
            color="#16A34A"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Profesionales totales"
            value={totalProfessionals}
            description="En todas las sedes"
            icon={<MedicalServices />}
            color="#9333EA"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            title="Turnos hoy"
            value={totalAppointmentsToday}
            description="Volumen global del día"
            icon={<CalendarMonth />}
            color="#EA580C"
          />
        </Grid>
      </Grid>

      {activeSection === "overview" ? (
        <Grid container spacing={2.5}>
          {organizations.map((org) => (
            <Grid key={org.id} size={{ xs: 12, md: 6 }}>
              <Card elevation={0} sx={{ border: "1px solid #E2E8F0", height: "100%" }}>
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 2,
                      mb: 1.5,
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {org.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {org.category} · {org.address}
                      </Typography>
                    </Box>
                    <Chip
                      label={org.status === "ACTIVE" ? "Activa" : "Inactiva"}
                      color={org.status === "ACTIVE" ? "success" : "default"}
                      size="small"
                    />
                  </Box>

                  <Box sx={{ display: "flex", gap: 3, mt: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>{org.professionalsCount}</strong> profesionales
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>{org.appointmentsToday}</strong> turnos hoy
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", gap: 1, mt: 2.5 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Edit />}
                      onClick={() => openEditDialog(org)}
                    >
                      Editar
                    </Button>
                    <Button
                      size="small"
                      color="primary"
                      onClick={() => setActiveSection("organizations")}
                    >
                      Ver en tabla
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
          <CardContent sx={{ p: 3, pb: 2 }}>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <TextField
                size="small"
                placeholder="Buscar por nombre, rubro o correo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: { xs: "100%", sm: 300 } }}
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

              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel id="org-status-filter-label">Estado</InputLabel>
                <Select
                  labelId="org-status-filter-label"
                  value={statusFilter}
                  label="Estado"
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
                  }
                >
                  <MenuItem value="ALL">Todas</MenuItem>
                  <MenuItem value="ACTIVE">Activas</MenuItem>
                  <MenuItem value="INACTIVE">Inactivas</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </CardContent>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Organización</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Contacto</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">
                    Profesionales
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">
                    Turnos hoy
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">
                    Estado
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="right">
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrgs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                      <Typography color="text.secondary">
                        No se encontraron organizaciones con esos filtros.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrgs.map((org) => (
                    <TableRow key={org.id} hover>
                      <TableCell>
                        <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                          {org.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {org.category} · {org.address}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{org.email}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {org.phone}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">{org.professionalsCount}</TableCell>
                      <TableCell align="center">{org.appointmentsToday}</TableCell>
                      <TableCell align="center">
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <Switch
                            size="small"
                            checked={org.status === "ACTIVE"}
                            onChange={() => handleToggleStatus(org)}
                          />
                          <Chip
                            label={org.status === "ACTIVE" ? "Activa" : "Inactiva"}
                            color={org.status === "ACTIVE" ? "success" : "default"}
                            size="small"
                          />
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Editar organización">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => openEditDialog(org)}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar organización">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setOrgToDelete(org)}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Dialog Crear / Editar */}
      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingOrg ? "Editar organización" : "Nueva organización"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                required
                label="Nombre de la organización"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Categoría / Rubro"
                placeholder="Ej. Clínica médica, Odontología"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id="org-form-status-label">Estado</InputLabel>
                <Select
                  labelId="org-form-status-label"
                  value={form.status}
                  label="Estado"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as "ACTIVE" | "INACTIVE",
                    })
                  }
                >
                  <MenuItem value="ACTIVE">Activa</MenuItem>
                  <MenuItem value="INACTIVE">Inactiva</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Dirección"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Correo electrónico"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Teléfono"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Especialidades (separadas por coma)"
                placeholder="Clínica Médica, Cardiología, Pediatría"
                value={form.specialtiesText}
                onChange={(e) =>
                  setForm({ ...form, specialtiesText: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setFormOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleSaveOrganization}
            disabled={!form.name.trim()}
          >
            {editingOrg ? "Guardar cambios" : "Crear organización"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Confirmar Eliminación */}
      <Dialog
        open={Boolean(orgToDelete)}
        onClose={() => setOrgToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Eliminar organización</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Estás seguro de eliminar <strong>{orgToDelete?.name}</strong>? Esta
            acción quitará la organización del listado.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOrgToDelete(null)}>Cancelar</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
          >
            Eliminar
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
