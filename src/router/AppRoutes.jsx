import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';

// Mascotas
import MascotasPage from '../pages/MascotasPage';
import PetDetailPage from '../pages/PetDetailPage';
import AdoptionFormPage from '../pages/AdoptionFormPage';

// Dashboards
import DashboardAdoptante from '../pages/DashboardAdoptante';
import DashboardRescatista from '../pages/DashboardRescatista';
import CrearMascotaPage from "../pages/CrearMascotaPage";
import EditPetPage from '../pages/EditPetPage';

// Comunidad
import ComunidadPage from '../pages/ComunidadPage';
import CrearPostPage from '../pages/CrearPostPage';
import PostDetallePage from '../pages/PostDetallePage';

// Solicitudes
import SolicitudesPage from '../pages/SolicitudesPage';
import SolicitudDetallePage from '../pages/SolicitudDetallePage';

// Perfil y Configuración
import PerfilPage from '../pages/PerfilPage';
import ConfiguracionPage from '../pages/ConfiguracionPage';

// Admin Panel
import AdminPanelGeneral from '../pages/AdminPanelGeneral';
import AdminUsuarios from '../pages/AdminUsuarios';
import AdminMascotas from '../pages/AdminMascotas';
import AdminSolicitudes from '../pages/AdminSolicitudes';
import AdminPublicaciones from '../pages/AdminPublicaciones';
import AdminEliminacionCuentas from '../pages/AdminEliminacionCuentas';
import AdminCambioRol from '../pages/AdminCambioRol';

// Seguridad
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../context/AuthContext';

const DashboardRedirect = () => {
  const { user } = useAuth();
  if (user?.tipoUsuario === 'Rescatista') return <Navigate to="/dashboard-rescatista" />;
  if (user?.tipoUsuario === 'Administrador') return <Navigate to="/admin/panel" />;
  return <Navigate to="/dashboard-adoptante" />;
};

export default function AppRoutes() {
  return (
    <Routes>
      {/* Rutas Públicas */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      <Route path="/mascotas" element={<MascotasPage />} />
      <Route path="/mascotas/:id" element={<PetDetailPage />} />
      
      <Route path="/comunidad" element={<ComunidadPage />} />
      <Route path="/comunidad/:id" element={<PostDetallePage />} />
      
      {/* Rutas Protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route path="/crear-post" element={<CrearPostPage />} />
        <Route path="/mascotas/:id/solicitar" element={<AdoptionFormPage />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/perfil" element={<PerfilPage />} />
        <Route path="/configuracion" element={<ConfiguracionPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Adoptante']} />}>
        <Route path="/dashboard-adoptante" element={<DashboardAdoptante />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Rescatista']} />}>
        <Route path="/dashboard-rescatista" element={<DashboardRescatista />} />
        <Route path="/solicitudes" element={<SolicitudesPage />} />
        <Route path="/solicitud/:id" element={<SolicitudDetallePage />} />
        <Route path="/crear-mascota" element={<CrearMascotaPage />} />
        <Route path="/editar-mascota/:id" element={<EditPetPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['Administrador']} />}>
        <Route path="/admin/panel" element={<AdminPanelGeneral />} />
        <Route path="/admin/usuarios" element={<AdminUsuarios />} />
        <Route path="/admin/mascotas" element={<AdminMascotas />} />
        <Route path="/admin/solicitudes" element={<AdminSolicitudes />} />
        <Route path="/admin/eliminacion-cuentas" element={<AdminEliminacionCuentas />} />
        <Route path="/admin/publicaciones" element={<AdminPublicaciones />} />
        <Route path="/admin/cambio-rol" element={<AdminCambioRol />} />
      </Route>

      <Route path="*" element={<div className="pt-32 text-center font-bold text-2xl">404 - Página no encontrada 😕</div>} />
    </Routes>
  );
}