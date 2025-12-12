import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminSolicitudes() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.tipoUsuario !== 'Administrador') {
      navigate('/login');
      return;
    }
    cargarSolicitudes();
  }, [isAuthenticated, user?.tipoUsuario, navigate]);

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/solicitudes/recibidas');
      setSolicitudes(res.data || []);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
      toast.error('Error cargando solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const cambiarEstado = async (solicitudId, nuevoEstado) => {
    try {
      await api.put(`/solicitudes/${solicitudId}`, { estadoSolicitud: nuevoEstado });
      setSolicitudes(solicitudes.map(s => 
        s._id === solicitudId ? { ...s, estadoSolicitud: nuevoEstado } : s
      ));
      toast.success(`Estado cambiado a ${nuevoEstado} ✅`);
    } catch (error) {
      console.error('Error cambiando estado:', error);
      toast.error('Error cambiando estado');
    }
  };

  const eliminarSolicitud = async (solicitudId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta solicitud?')) return;
    
    try {
      await api.delete(`/solicitudes/${solicitudId}`);
      setSolicitudes(solicitudes.filter(s => s._id !== solicitudId));
      setSolicitudSeleccionada(null);
      toast.success('Solicitud eliminada ✅');
    } catch (error) {
      console.error('Error eliminando solicitud:', error);
      toast.error('Error eliminando solicitud');
    }
  };

  const solicitudesFiltradas = solicitudes.filter(s => {
    const coincideFiltro = filtroEstado === 'Todos' || s.estadoSolicitud === filtroEstado;
    return coincideFiltro;
  });

  const getEstadoColor = (estado) => {
    switch(estado) {
      case 'Enviada': return darkMode ? 'bg-yellow-950/50 text-yellow-300' : 'bg-yellow-100 text-yellow-700';
      case 'Revisando': return darkMode ? 'bg-blue-950/50 text-blue-300' : 'bg-blue-100 text-blue-700';
      case 'Aprobada': return darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-700';
      case 'Rechazada': return darkMode ? 'bg-red-950/50 text-red-300' : 'bg-red-100 text-red-700';
      case 'Cancelada': return darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700';
      default: return darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700';
    }
  };

  const estadísticas = {
    total: solicitudes.length,
    enviadas: solicitudes.filter(s => s.estadoSolicitud === 'Enviada' || s.estadoSolicitud === 'Revisando').length,
    aprobadas: solicitudes.filter(s => s.estadoSolicitud === 'Aprobada').length,
    rechazadas: solicitudes.filter(s => s.estadoSolicitud === 'Rechazada' || s.estadoSolicitud === 'Cancelada').length,
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cargando solicitudes...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">📋 Gestión de Solicitudes</h1>
          <p className="text-lg opacity-90">Total: {solicitudes.length} solicitudes de adopción</p>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>{estadísticas.total}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>{estadísticas.enviadas}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Pendientes</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{estadísticas.aprobadas}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Aprobadas</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-red-400' : 'text-red-600'}`}>{estadísticas.rechazadas}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rechazadas</p>
          </div>
        </div>

        {/* Filtro */}
        <div>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={`px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white border border-gray-300'}`}
          >
            <option value="Todos">Todos los estados</option>
            <option value="Enviada">Pendientes</option>
            <option value="Revisando">En proceso</option>
            <option value="Aprobada">Aprobadas</option>
            <option value="Rechazada">Rechazadas</option>
            <option value="Cancelada">Canceladas</option>
          </select>
        </div>

        {/* Tabla de solicitudes */}
        <div className={`rounded-2xl shadow-lg overflow-hidden ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
          {solicitudesFiltradas.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-100'}`}>
                  <tr>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Mascota</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Adoptante</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Rescatista</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Estado</th>
                    <th className={`px-6 py-4 text-center font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudesFiltradas.map((s) => (
                    <tr key={s._id} className={`border-b transition ${darkMode ? 'border-gray-700 hover:bg-gray-800' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-4">
                        <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{s.mascotaId?.nombre || 'Mascota'}</p>
                      </td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{s.adoptanteId?.nombre || 'No asignado'}</td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{s.rescatistaId?.nombre || 'No asignado'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getEstadoColor(s.estadoSolicitud)}`}>
                          {s.estadoSolicitud}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setSolicitudSeleccionada(s)}
                          className={`font-bold ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={`text-center py-12 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              <p className="text-lg">No se encontraron solicitudes</p>
            </div>
          )}
        </div>

        {/* Modal de detalles */}
        {solicitudSeleccionada && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className={`rounded-2xl max-w-2xl w-full p-8 space-y-6 max-h-96 overflow-y-auto ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
              <div className="space-y-2">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Solicitud: {solicitudSeleccionada.mascotaId?.nombre}</h2>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>ID: {solicitudSeleccionada._id}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Adoptante</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{solicitudSeleccionada.adoptanteId?.nombre || '-'}</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{solicitudSeleccionada.adoptanteId?.correo || '-'}</p>
                </div>
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rescatista</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{solicitudSeleccionada.rescatistaId?.nombre || '-'}</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{solicitudSeleccionada.rescatistaId?.correo || '-'}</p>
                </div>
              </div>

              <div>
                <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Información adicional</p>
                <div className={`p-4 rounded-lg max-h-32 overflow-y-auto ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                  {solicitudSeleccionada.preguntasAdicionales ? (
                    <div className={`text-sm space-y-2 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                      {typeof solicitudSeleccionada.preguntasAdicionales === 'string' 
                        ? JSON.parse(solicitudSeleccionada.preguntasAdicionales).map((req, i) => (
                          <p key={i}><strong>{req.pregunta}:</strong> {req.respuesta}</p>
                        ))
                        : <p>Sin información adicional</p>
                      }
                    </div>
                  ) : (
                    <p className={`${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Sin información adicional</p>
                  )}
                </div>
              </div>

              <div>
                <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cambiar estado</p>
                <select
                  value={solicitudSeleccionada.estadoSolicitud}
                  onChange={(e) => cambiarEstado(solicitudSeleccionada._id, e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-300'}`}
                >
                  <option value="Enviada">Enviada</option>
                  <option value="Aprobada">Aprobada</option>
                  <option value="Rechazada">Rechazada</option>
                </select>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  onClick={() => setSolicitudSeleccionada(null)}
                  className={`flex-1 px-4 py-2 rounded-lg font-bold transition ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    eliminarSolicitud(solicitudSeleccionada._id);
                  }}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Botón volver */}
        <button
          onClick={() => navigate('/admin/panel')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          ← Volver
        </button>
      </div>
    </DashboardLayout>
  );
}
