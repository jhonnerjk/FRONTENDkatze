import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminPanelGeneral() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsuarios: 0,
    totalMascotas: 0,
    totalSolicitudes: 0,
    totalPublicaciones: 0,
    adoptacionesExitosas: 0,
    tasaExito: 0,
    usuariosRecientes: [],
    adopcionesRecientes: [],
    actividadReciente: [],
    solicitudesEliminacion: 0
  });

  useEffect(() => {
    if (!isAuthenticated || user?.tipoUsuario !== 'Administrador') {
      navigate('/login');
      return;
    }
    cargarEstadisticas();
  }, [isAuthenticated, user?.tipoUsuario, navigate]);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      
      // Cargar todos los datos en paralelo
      const [usuariosRes, mascotasRes, solicitudesRes, publicacionesRes, eliminacionRes] = await Promise.all([
        api.get('/usuarios'),
        api.get('/mascotas'),
        api.get('/solicitudes/recibidas'),
        api.get('/posts'),
        api.get('/solicitudes-eliminacion')
      ]);

      const usuarios = usuariosRes.data || [];
      const mascotas = Array.isArray(mascotasRes.data) ? mascotasRes.data : mascotasRes.data?.mascotas || [];
      const solicitudes = solicitudesRes.data || [];
      const publicaciones = publicacionesRes.data || [];
      const eliminacionesData = eliminacionRes.data || [];
      
      // Contar solicitudes de eliminación pendientes
      const solicitudesEliminacionPendientes = eliminacionesData.filter(s => s.estado === 'Pendiente').length;

      // Calcular estadísticas
      const adoptacionesExitosas = solicitudes.filter(s => s.estadoSolicitud === 'Aprobada').length;
      const tasaExito = solicitudes.length > 0 
        ? Math.round((adoptacionesExitosas / solicitudes.length) * 100) 
        : 0;

      // Últimos usuarios (últimos 5)
      const usuariosRecientes = usuarios.slice(-5).reverse();

      // Últimas adopciones exitosas (últimas 5)
      const adopcionesRecientes = solicitudes
        .filter(s => s.estadoSolicitud === 'Aprobada')
        .slice(-5)
        .reverse();

      setStats({
        totalUsuarios: usuarios.length,
        totalMascotas: mascotas.length,
        totalSolicitudes: solicitudes.length,
        totalPublicaciones: publicaciones.length,
        adoptacionesExitosas,
        tasaExito,
        usuariosRecientes,
        adopcionesRecientes,
        actividadReciente: [],
        solicitudesEliminacion: solicitudesEliminacionPendientes
      });
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      toast.error('Error cargando datos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cargando panel...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Panel Admin 🛡️</h1>
          <p className="text-lg opacity-90">Estadísticas y resumen de la plataforma KATZE</p>
        </div>

        {/* KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Total Usuarios */}
          <div className={`rounded-2xl shadow-lg p-6 border-l-4 border-blue-500 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Usuarios</p>
            <p className={`text-4xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{stats.totalUsuarios}</p>
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>👥 Registrados</p>
          </div>

          {/* Total Mascotas */}
          <div className={`rounded-2xl shadow-lg p-6 border-l-4 border-purple-500 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Mascotas</p>
            <p className={`text-4xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>{stats.totalMascotas}</p>
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>🐾 En plataforma</p>
          </div>

          {/* Total Solicitudes */}
          <div className={`rounded-2xl shadow-lg p-6 border-l-4 border-yellow-500 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Solicitudes</p>
            <p className={`text-4xl font-bold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>{stats.totalSolicitudes}</p>
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>📋 Generadas</p>
          </div>

          {/* Adopciones Exitosas */}
          <div className={`rounded-2xl shadow-lg p-6 border-l-4 border-green-500 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Adopciones</p>
            <p className={`text-4xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{stats.adoptacionesExitosas}</p>
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>✅ Exitosas</p>
          </div>

          {/* Tasa de Éxito */}
          <div className={`rounded-2xl shadow-lg p-6 border-l-4 border-green-600 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tasa Éxito</p>
            <p className={`text-4xl font-bold ${darkMode ? 'text-green-400' : 'text-green-700'}`}>{stats.tasaExito}%</p>
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>📈 Aprobadas</p>
          </div>
        </div>

        {/* Total Publicaciones */}
        <div className={`rounded-2xl shadow-lg p-6 border-t-4 border-orange-500 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
          <p className={`text-sm font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Publicaciones</p>
          <p className={`text-4xl font-bold ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>{stats.totalPublicaciones}</p>
          <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>📝 En comunidad</p>
        </div>

        {/* Sección de Gestión */}
        <div className={`rounded-2xl shadow-lg p-8 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-100'}`}>
          <h2 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>🛠️ Gestión</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/admin/usuarios')}
              className={`p-4 rounded-lg font-bold transition ${darkMode ? 'bg-blue-950/30 hover:bg-blue-900/50 text-blue-300 border border-blue-700' : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'}`}
            >
              👥 Gestionar Usuarios
            </button>
            <button
              onClick={() => navigate('/admin/mascotas')}
              className={`p-4 rounded-lg font-bold transition ${darkMode ? 'bg-purple-950/30 hover:bg-purple-900/50 text-purple-300 border border-purple-700' : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200'}`}
            >
              🐾 Gestionar Mascotas
            </button>
            <button
              onClick={() => navigate('/admin/solicitudes')}
              className={`p-4 rounded-lg font-bold transition ${darkMode ? 'bg-yellow-950/30 hover:bg-yellow-900/50 text-yellow-300 border border-yellow-700' : 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200'}`}
            >
              📋 Solicitudes de Adopción
            </button>
            <button
              onClick={() => navigate('/admin/eliminacion-cuentas')}
              className={`p-4 rounded-lg font-bold transition relative ${darkMode ? 'bg-red-950/30 hover:bg-red-900/50 text-red-300 border border-red-700' : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'}`}
            >
              🗑️ Eliminación de Cuentas
              {stats.solicitudesEliminacion > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
                  {stats.solicitudesEliminacion}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/admin/publicaciones')}
              className={`p-4 rounded-lg font-bold transition ${darkMode ? 'bg-orange-950/30 hover:bg-orange-900/50 text-orange-300 border border-orange-700' : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'}`}
            >
              📝 Publicaciones
            </button>
          </div>
        </div>

        {/* Sección de últimos registros */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Últimos Usuarios */}
          <div className={`rounded-2xl shadow-lg p-8 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>👥 Últimos Usuarios Registrados</h3>
            
            {stats.usuariosRecientes.length > 0 ? (
              <div className="space-y-3">
                {stats.usuariosRecientes.map((usuario) => (
                  <div key={usuario._id} className={`rounded-lg p-4 transition ${darkMode ? 'border border-gray-700 hover:bg-gray-800 hover:border-orange-500' : 'border border-gray-200 hover:bg-gray-50'}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{usuario.nombre}</p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{usuario.correo}</p>
                      </div>
                      <span className={`px-3 py-1 text-xs rounded-full font-bold ${darkMode ? 'bg-blue-950/50 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>
                        {usuario.tipoUsuario}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={`text-center py-8 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>No hay usuarios aún</p>
            )}
          </div>

          {/* Últimas Adopciones Exitosas */}
          <div className={`rounded-2xl shadow-lg p-8 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <h3 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>✅ Últimas Adopciones Exitosas</h3>
            
            {stats.adopcionesRecientes.length > 0 ? (
              <div className="space-y-3">
                {stats.adopcionesRecientes.map((solicitud) => (
                  <div key={solicitud._id} className={`rounded-lg p-4 transition ${darkMode ? 'border border-gray-700 hover:bg-gray-800 hover:border-orange-500' : 'border border-gray-200 hover:bg-gray-50'}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{solicitud.mascotaId?.nombre || 'Mascota'}</p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {solicitud.adoptanteId?.nombre || 'Adoptante'} → {solicitud.rescatistaId?.nombre || 'Rescatista'}
                        </p>
                      </div>
                      <span className={`px-3 py-1 text-xs rounded-full font-bold ${darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-700'}`}>
                        Aprobada
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className={`text-center py-8 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>No hay adopciones aún</p>
            )}
          </div>
        </div>

        {/* Botón volver */}
        <button
          onClick={() => navigate('/dashboard')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          ← Volver al Dashboard
        </button>
      </div>
    </DashboardLayout>
  );
}
