import React, { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import MainLayout from './MainLayout';
import api from '../../services/api';

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { darkMode } = useTheme();
  const role = user?.tipoUsuario || 'Adoptante';
  const [eliminacionCount, setEliminacionCount] = useState(0);
  const [cambioRolCount, setCambioRolCount] = useState(0);

  // Cargar contador de solicitudes de eliminación para admin
  useEffect(() => {
    if (role === 'Administrador') {
      const loadEliminacionCount = async () => {
        try {
          const response = await api.get('/solicitudes-eliminacion');
          const pendientes = response.data?.filter(s => s.estado === 'Pendiente')?.length || 0;
          setEliminacionCount(pendientes);
        } catch (error) {
          console.error('Error cargando contador:', error);
        }
      };
      loadEliminacionCount();
      
      const loadCambioRolCount = async () => {
        try {
          // Solo cargar si es administrador
          if (role === 'Administrador') {
            const response = await api.get('/solicitudes-cambio-rol');
            const pendientes = response.data?.filter(s => s.estado === 'Pendiente')?.length || 0;
            setCambioRolCount(pendientes);
          }
        } catch (error) {
          console.error('Error cargando contador cambio rol:', error);
        }
      };
      loadCambioRolCount();
      
      // Actualizar cada 10 segundos
      const intervalEliminacion = setInterval(loadEliminacionCount, 10000);
      const intervalCambioRol = setInterval(loadCambioRolCount, 10000);
      
      return () => {
        clearInterval(intervalEliminacion);
        clearInterval(intervalCambioRol);
      };
    }
  }, [role, location]);

  const sidebarItems = useMemo(() => {
    if (role === 'Administrador') {
      return [
        { label: 'Panel General', to: '/admin/panel', icon: '📊' },
        { label: 'Usuarios', to: '/admin/usuarios', icon: '👥' },
        { label: 'Mascotas', to: '/admin/mascotas', icon: '🐾' },
        { label: 'Solicitudes', to: '/admin/solicitudes', icon: '📋' },
        { label: 'Cambio de Rol', to: '/admin/cambio-rol', icon: '🚑', badge: cambioRolCount },
        { label: 'Eliminación de Cuentas', to: '/admin/eliminacion-cuentas', icon: '🗑️', badge: eliminacionCount },
        { label: 'Publicaciones', to: '/admin/publicaciones', icon: '📝' },
        { label: 'Cerrar Sesión', action: () => { logout(); navigate('/login'); }, icon: '🚪' },
      ];
    }

    if (role === 'Rescatista') {
      return [
        { label: 'Inicio', to: '/dashboard-rescatista', icon: '🏠' },
        { label: 'Mis Mascotas', to: '/dashboard-rescatista#mismascotas', icon: '🐾' },
        { label: 'Crear Mascota', to: '/crear-mascota', icon: '➕' },
        { label: 'Solicitudes', to: '/solicitudes', icon: '📬' },
        { label: 'Mi Perfil', to: '/perfil', icon: '👤' },
        { label: 'Configuración', to: '/configuracion', icon: '⚙️' },
        { label: 'Cerrar Sesión', action: () => { logout(); navigate('/login'); }, icon: '🚪' },
      ];
    }

    return [
      { label: 'Inicio', to: '/dashboard', icon: '🏠' },
      { label: 'Mis Solicitudes', to: '/dashboard#solicitudes', icon: '📬' },
      { label: 'Mascotas Disponibles', to: '/mascotas', icon: '🐾' },
      { label: 'Mi Perfil', to: '/perfil', icon: '👤' },
      { label: 'Configuración', to: '/configuracion', icon: '⚙️' },
      { label: 'Cerrar Sesión', action: () => { logout(); navigate('/login'); }, icon: '🚪' },
    ];
  }, [role, logout, navigate, eliminacionCount, cambioRolCount]);

  const isActive = (to) => {
    if (!to) return false;
    // Remover hash de la URL para comparación
    const cleanTo = to.split('#')[0];
    const currentPath = location.pathname;
    
    // Comparación exacta
    if (currentPath === cleanTo) return true;
    
    // Comparación para rutas con inicio similar (ej: /dashboard-rescatista incluye /dashboard-rescatista)
    if (cleanTo === '/dashboard' && currentPath.startsWith('/dashboard')) return true;
    
    return false;
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Contenido principal */}
          <div className="flex-1">
            {children}
          </div>

          {/* Sidebar derecha */}
          <aside className="w-full lg:w-72 shrink-0">
            <div className={`sticky top-24 rounded-2xl shadow-lg p-6 space-y-1 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} border`}>
              <div className={`mb-6 pb-4 ${darkMode ? 'border-gray-700' : 'border-gray-100'} border-b`}>
                <p className={`text-xs uppercase tracking-wider mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-400'}`}>Panel de Control</p>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <span className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{user?.nombre || 'Usuario'}</span>
                </p>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-400'}`}>{role}</p>
              </div>
              
              <nav className="space-y-1">
                {sidebarItems.map((item) => (
                  item.action ? (
                    <button
                      key={item.label}
                      onClick={item.action}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors text-left ${
                        darkMode 
                          ? 'hover:bg-gray-700 text-gray-200' 
                          : 'hover:bg-orange-50 text-[#221810]'
                      }`}
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  ) : (
                    <Link
                      key={item.label}
                      to={item.to}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                        isActive(item.to) 
                          ? darkMode
                            ? 'bg-orange-900/50 text-orange-300 shadow-sm'
                            : 'bg-orange-100 text-[#ec7113] shadow-sm'
                          : darkMode
                            ? 'text-gray-200 hover:bg-gray-700'
                            : 'text-[#221810] hover:bg-orange-50'
                      }`}
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span className="flex-1">{item.label}</span>
                      {item.badge > 0 && (
                        <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  )
                ))}
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </MainLayout>
  );
}
