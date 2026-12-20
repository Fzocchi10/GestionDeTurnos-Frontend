import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import { MedicalServices } from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import { userService } from "../apiClient/userService";
import { useAuth } from "../context/AuthProvider";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);


  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await userService.login(email, password);    
      login(response);
      navigate("/home", { replace: true });
    } catch (err) {
        setError(
        err instanceof Error
          ? err.message
          : "Credenciales inválidas o error de conexión."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container maxWidth={false} disableGutters>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#F1F5F9",
          p: 2,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            width: "100%",
            maxWidth: 420,
            p: { xs: 3, sm: 5 },
            borderRadius: 3,
          }}
        >
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <Box
              sx={{
                width: 65,
                height: 65,
                borderRadius: 3,
                bgcolor: "primary.main",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <MedicalServices sx={{ fontSize: 38 }} />
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Clínica Salud
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Sistema de gestión de turnos
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>
              Correo electrónico
            </Typography>

            <TextField
              fullWidth
              placeholder="usuario@clinica.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              margin="dense"
            />

            <Typography sx={{ fontWeight: 600, mt: 2, mb: 1 }}>
              Contraseña
            </Typography>

            <TextField
              fullWidth
              placeholder="Ingresá tu contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              margin="dense"
            />

            <Box sx={{ textAlign: "right", mt: 1, mb: 3 }}>
              <Typography
                variant="body2"
                color="primary"
                sx={{ cursor: "pointer" }}
              >
                ¿Olvidaste tu contraseña?
              </Typography>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isSubmitting}
              sx={{ py: 1.5 }}
            >
              {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
            </Button>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              textAlign: "center",
              display: "block",
              mt: 4,
            }}
          >
            © 2026 Clínica Salud. Todos los derechos reservados.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
}