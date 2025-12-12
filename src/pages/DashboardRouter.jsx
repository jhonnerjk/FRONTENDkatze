import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardAdoptante from './DashboardAdoptante';
import DashboardRescatista from './DashboardRescatista';
import DashboardAdmin from './DashboardAdmin';

export default function DashboardRouter() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirigir según el tipo de usuario
  switch (user?.tipoUsuario) {
    case 'Adoptante':
      return <DashboardAdoptante />;
    case 'Rescatista':
      return <DashboardRescatista />;
    case 'Administrador':
      return <DashboardAdmin />;
    default:
      return <Navigate to="/" replace />;
  }
}
