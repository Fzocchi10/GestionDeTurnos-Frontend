import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";

import theme from "./theme/theme";
import Login from "./pages/Login";
import Home from "./pages/Home";
import SuperAdminHome from "./pages/SuperAdminHome";
import AdminHome from "./pages/AdminHome";
import ProfessionalHome from "./pages/ProfessionalHome";
import PatientHome from "./pages/PatientHome";
import ROLES from "./model/Roles";
import { RoutePrivate } from "./components/RoutePrivate";


function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/home" element={<Home />} />


          <Route element={<RoutePrivate roles={[ROLES.SUPER_ADMIN]} />}>
            <Route path="/super-admin-home" element={<SuperAdminHome />} />
          </Route>

          <Route element={<RoutePrivate roles={[ROLES.ADMIN]} />}>
            <Route path="/admin-home" element={<AdminHome />} />
          </Route>

          <Route element={<RoutePrivate roles={[ROLES.PROFESIONAL]} />}>
            <Route path="/professional-home" element={<ProfessionalHome />} />
          </Route>

          <Route element={<RoutePrivate roles={[ROLES.PATIENT]} />}>
            <Route path="/patient-home" element={<PatientHome />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
