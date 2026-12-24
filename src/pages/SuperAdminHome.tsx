import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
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
  Block,
  CheckCircle,
  Dashboard,
  Delete,
  Edit,
  Refresh,
  Search,
} from "@mui/icons-material";
import DashboardLayout, { type NavItem } from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import { adminService } from "../apiClient/adminService";
import type {
  Organization,
  OrganizationCreate,
  OrganizationUpdate,
} from "../model/Organization";
import type { BusinessType } from "../model/types/types";

const menuItems: NavItem[] = [
  { id: "overview", label: "Resumen global", icon: <Dashboard /> },
  { id: "organizations", label: "Organizaciones", icon: <Apartment /> },
];

const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  CLINIC: "Clínica",
  INDEPENDENT: "Independiente",
};

interface OrgFormState {
  name: string;
  businessType: BusinessType;
  username: string;
  password: string;
  role: string;
  status: boolean;
}

const emptyForm: OrgFormState = {
  name: "",
  businessType: "CLINIC",
  username: "",
  password: "",
  role: "ADMIN",
  status: true,
};

interface SnackbarState {
  message: string;
  severity: "success" | "error";
}

function formatDate(rawDate?: string): string {
  if (!rawDate) return "—";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function SuperAdminHome() {
  const [activeSection, setActiveSection] = useState("organizations");
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "INACTIVE"
  >("ALL");

  const [formOpen, setFormOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [form, setForm] = useState<OrgFormState>(emptyForm);

  const [orgToDelete, setOrgToDelete] = useState<Organization | null>(null);
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);

  const showMessage = useCallback(
    (message: string, severity: "success" | "error" = "success") => {
      setSnackbar({ message, severity });
    },
    []
  );

  const getOrganizations = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminService.getAllOrganizations();
      setOrganizations(Array.isArray(response) ? response : []);
    } catch (err) {
      showMessage(
        err instanceof Error
          ? err.message
          : "Error al cargar las organizaciones.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    void getOrganizations();
  }, [getOrganizations]);

  const filteredOrgs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return organizations.filter((org) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? org.status : !org.status);
      const matchesQuery =
        !query ||
        org.name?.toLowerCase().includes(query) ||
        org.username?.toLowerCase().includes(query) ||
        org.businessType?.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [organizations, search, statusFilter]);

  const activeCount = useMemo(
    () => organizations.filter((o) => o.status).length,
    [organizations]
  );
  const inactiveCount = organizations.length - activeCount;

  const openCreateDialog = () => {
    setEditingOrg(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEditDialog = (org: Organization) => {
    setEditingOrg(org);
    setForm({
      name: org.name,
      businessType: org.businessType,
      username: org.username ?? "",
      password: "",
      role: "ADMIN",
      status: org.status,
    });
    setFormOpen(true);
  };

  const isCreateValid =
    form.name.trim().length > 0 &&
    form.username.trim().length > 0 &&
    form.password.trim().length > 0 &&
    form.role.trim().length > 0;

  const isEditValid = form.name.trim().length > 0;

  const handleSaveOrganization = async () => {
    const trimmedName = form.name.trim();
    if (!trimmedName) return;

    setIsSaving(true);
    try {
      if (editingOrg) {
        const payload: OrganizationUpdate = {
          name: trimmedName,
          businessType: form.businessType,
          status: form.status,
          username: form.username.trim() || undefined,
        };
        await adminService.updateOrganization(editingOrg.id, payload);
        showMessage(`Organización "${trimmedName}" actualizada.`);
      } else {
        const payload: OrganizationCreate = {
          name: trimmedName,
          businessType: form.businessType,
          username: form.username.trim(),
          password: form.password,
          role: form.role,
        };
        await adminService.createOrganization(payload);
        showMessage(`Organización "${trimmedName}" creada correctamente.`);
      }

      setFormOpen(false);
      setEditingOrg(null);
      setForm(emptyForm);
      await getOrganizations();
    } catch (err) {
      showMessage(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la organización.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (org: Organization) => {
    const nextStatus = !org.status;
    setTogglingId(org.id);
    try {
      const payload: OrganizationUpdate = {
        name: org.name,
        businessType: org.businessType,
        status: nextStatus,
        username: org.username,
      };
      await adminService.updateOrganization(org.id, payload);
      setOrganizations((prev) =>
        prev.map((item) =>
          item.id === org.id ? { ...item, status: nextStatus } : item
        )
      );
      showMessage(
        `"${org.name}" ahora está ${nextStatus ? "activa" : "inactiva"}.`
      );
    } catch (err) {
      showMessage(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar el estado de la organización.",
        "error"
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!orgToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteOrganization(orgToDelete.id);
      setOrganizations((prev) =>
        prev.filter((item) => item.id !== orgToDelete.id)
      );
      showMessage(`Organización "${orgToDelete.name}" eliminada.`);
      setOrgToDelete(null);
    } catch (err) {
      showMessage(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar la organización.",
        "error"
      );
    } finally {
      setIsDeleting(false);
    }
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
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => void getOrganizations()}
            disabled={isLoading}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={openCreateDialog}
            sx={{ px: 2.5, py: 1.1 }}
          >
            Nueva organización
          </Button>
        </Box>
      }
    >
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <StatCard
            title="Total organizaciones"
            value={organizations.length}
            description="Registradas en el sistema"
            icon={<Apartment />}
            color="#2563EB"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <StatCard
            title="Activas"
            value={activeCount}
            description="Organizaciones habilitadas"
            icon={<CheckCircle />}
            color="#16A34A"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <StatCard
            title="Inactivas"
            value={inactiveCount}
            description="Organizaciones deshabilitadas"
            icon={<Block />}
            color="#64748B"
          />
        </Grid>
      </Grid>

      {isLoading ? (
        <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
          <CardContent sx={{ py: 8, textAlign: "center" }}>
            <CircularProgress size={36} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Cargando organizaciones...
            </Typography>
          </CardContent>
        </Card>
      ) : activeSection === "overview" ? (
        organizations.length === 0 ? (
          <Card elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
            <CardContent sx={{ py: 6, textAlign: "center" }}>
              <Typography color="text.secondary">
                No hay organizaciones registradas todavía.
              </Typography>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={2.5}>
            {organizations.map((org) => (
              <Grid key={org.id} size={{ xs: 12, md: 6 }}>
                <Card
                  elevation={0}
                  sx={{ border: "1px solid #E2E8F0", height: "100%" }}
                >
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
                          {BUSINESS_TYPE_LABELS[org.businessType] ??
                            org.businessType}
                          {org.username ? ` · ${org.username}` : ""}
                        </Typography>
                      </Box>
                      <Chip
                        label={org.status ? "Activa" : "Inactiva"}
                        color={org.status ? "success" : "default"}
                        size="small"
                      />
                    </Box>

                    <Typography variant="caption" color="text.secondary">
                      Alta: {formatDate(org.registrationDate)}
                    </Typography>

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
        )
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
                placeholder="Buscar por nombre, tipo o usuario..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: { xs: "100%", sm: 320 } }}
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
                    setStatusFilter(
                      e.target.value as "ALL" | "ACTIVE" | "INACTIVE"
                    )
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
                  <TableCell sx={{ fontWeight: 600 }}>Tipo de negocio</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    Usuario administrador
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Fecha de alta</TableCell>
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
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={
                            BUSINESS_TYPE_LABELS[org.businessType] ??
                            org.businessType
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{org.username || "—"}</TableCell>
                      <TableCell>{formatDate(org.registrationDate)}</TableCell>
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
                            checked={org.status}
                            disabled={togglingId === org.id}
                            onChange={() => void handleToggleStatus(org)}
                          />
                          <Chip
                            label={org.status ? "Activa" : "Inactiva"}
                            color={org.status ? "success" : "default"}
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
        onClose={() => {
          if (!isSaving) setFormOpen(false);
        }}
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
                placeholder="Ej. Clinica Leone"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth required>
                <InputLabel id="org-business-type-label">
                  Tipo de negocio
                </InputLabel>
                <Select
                  labelId="org-business-type-label"
                  value={form.businessType}
                  label="Tipo de negocio"
                  onChange={(e) =>
                    setForm({
                      ...form,
                      businessType: e.target.value as BusinessType,
                    })
                  }
                >
                  <MenuItem value="CLINIC">Clínica</MenuItem>
                  <MenuItem value="INDEPENDENT">
                    Independiente
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {editingOrg ? (
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel id="org-status-label">Estado</InputLabel>
                  <Select
                    labelId="org-status-label"
                    value={form.status ? "ACTIVE" : "INACTIVE"}
                    label="Estado"
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value === "ACTIVE",
                      })
                    }
                  >
                    <MenuItem value="ACTIVE">Activa</MenuItem>
                    <MenuItem value="INACTIVE">Inactiva</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            ) : (
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required>
                  <InputLabel id="org-role-label">Rol del usuario</InputLabel>
                  <Select
                    labelId="org-role-label"
                    value={form.role}
                    label="Rol del usuario"
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value })
                    }
                  >
                    <MenuItem value="ADMIN">ADMIN</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                required={!editingOrg}
                type="email"
                label="Usuario administrador (correo)"
                placeholder="Ej. leone@gmail.com"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </Grid>

            {!editingOrg && (
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  required
                  type="password"
                  label="Contraseña"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setFormOpen(false)} disabled={isSaving}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={() => void handleSaveOrganization()}
            disabled={isSaving || (editingOrg ? !isEditValid : !isCreateValid)}
          >
            {isSaving
              ? "Guardando..."
              : editingOrg
              ? "Guardar cambios"
              : "Crear organización"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Confirmar Eliminación */}
      <Dialog
        open={Boolean(orgToDelete)}
        onClose={() => {
          if (!isDeleting) setOrgToDelete(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Eliminar organización</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            ¿Estás seguro de eliminar <strong>{orgToDelete?.name}</strong>? Esta
            acción no se puede deshacer.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOrgToDelete(null)} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => void handleConfirmDelete()}
            disabled={isDeleting}
          >
            {isDeleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={4000}
        onClose={() => setSnackbar(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar(null)}
          severity={snackbar?.severity ?? "success"}
          variant="filled"
        >
          {snackbar?.message}
        </Alert>
      </Snackbar>
    </DashboardLayout>
  );
}
