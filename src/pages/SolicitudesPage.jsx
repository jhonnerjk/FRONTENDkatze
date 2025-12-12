import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useTheme } from '../context/ThemeContext';
import solicitudService from '../services/solicitudService';
import toast from 'react-hot-toast';

export default function SolicitudesPage() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const cargarSolicitudes = async () => {
    try {
      const dataSol = await solicitudService.getRecibidas();
      setSolicitudes(Array.isArray(dataSol) ? dataSol : dataSol.solicitudes || []);
    } catch (error) {
      console.error('Error al cargar solicitudes:', error);
      toast.error('Error cargando solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const getPreguntasAdicionales = (preguntasJSON) => {
    try {
      if (!preguntasJSON) return 'Sin información';
      const data = typeof preguntasJSON === 'string' ? JSON.parse(preguntasJSON) : preguntasJSON;
      return data?.nombreCompleto || 'Ver detalles';
    } catch (error) {
      return 'Ver detalles';
    }
  };

  const getEstadoBadge = (estado) => {
    const styles = {
      Enviada: darkMode ? 'bg-yellow-900 text-yellow-100' : 'bg-yellow-100 text-yellow-700',
      Revisando: darkMode ? 'bg-blue-900 text-blue-100' : 'bg-blue-100 text-blue-700',
      Aprobada: darkMode ? 'bg-green-900 text-green-100' : 'bg-green-100 text-green-700',
      Rechazada: darkMode ? 'bg-red-900 text-red-100' : 'bg-red-100 text-red-700',
      Cancelada: darkMode ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-700'
    };
    return styles[estado] || (darkMode ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-700');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className="text-xl text-gray-500">Cargando solicitudes...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className={`rounded-2xl p-8 text-white ${darkMode ? 'bg-gradient-to-r from-[#ec7113] via-[#8a4100] to-[#1f1f1f]' : 'bg-gradient-to-r from-[#ec7113] to-orange-500'}`}>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                📬 Solicitudes Recibidas
              </h1>
              <p className="text-lg opacity-90">
                Gestiona las solicitudes de adopción de tus mascotas
              </p>
            </div>
            <div className={`backdrop-blur-sm px-6 py-3 rounded-xl ${darkMode ? 'bg-white/10' : 'bg-white/20'}`}>
              <p className="text-sm opacity-80">Total de solicitudes</p>
              <p className="text-4xl font-bold">{solicitudes.length}</p>
            </div>
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className={`border-2 rounded-xl p-4 ${darkMode ? 'bg-yellow-950/50 border-yellow-900 text-yellow-100' : 'bg-yellow-50 border-yellow-200'}`}>
            <p className={`text-sm font-semibold mb-1 ${darkMode ? 'text-yellow-300' : 'text-yellow-600'}`}>Enviadas</p>
            <p className={`text-3xl font-bold ${darkMode ? 'text-yellow-200' : 'text-yellow-700'}`}>
              {solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length}
            </p>
          </div>
          
          <div className={`border-2 rounded-xl p-4 ${darkMode ? 'bg-blue-950/50 border-blue-900 text-blue-100' : 'bg-blue-50 border-blue-200'}`}>
            <p className={`text-sm font-semibold mb-1 ${darkMode ? 'text-blue-300' : 'text-blue-600'}`}>Revisando</p>
            <p className={`text-3xl font-bold ${darkMode ? 'text-blue-200' : 'text-blue-700'}`}>
              {solicitudes.filter(s => s.estadoSolicitud === 'Revisando').length}
            </p>
          </div>
          
          <div className={`border-2 rounded-xl p-4 ${darkMode ? 'bg-green-950/50 border-green-900 text-green-100' : 'bg-green-50 border-green-200'}`}>
            <p className={`text-sm font-semibold mb-1 ${darkMode ? 'text-green-300' : 'text-green-600'}`}>Aprobadas</p>
            <p className={`text-3xl font-bold ${darkMode ? 'text-green-200' : 'text-green-700'}`}>
              {solicitudes.filter(s => s.estadoSolicitud === 'Aprobada').length}
            </p>
          </div>
          
          <div className={`border-2 rounded-xl p-4 ${darkMode ? 'bg-red-950/50 border-red-900 text-red-100' : 'bg-red-50 border-red-200'}`}>
            <p className={`text-sm font-semibold mb-1 ${darkMode ? 'text-red-300' : 'text-red-600'}`}>Rechazadas</p>
            <p className={`text-3xl font-bold ${darkMode ? 'text-red-200' : 'text-red-700'}`}>
              {solicitudes.filter(s => s.estadoSolicitud === 'Rechazada').length}
            </p>
          </div>
        </div>

        {/* Tabla de solicitudes */}
        <div className={`rounded-2xl shadow-lg p-6 md:p-8 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-100'}`}>
          <h2 className={`text-xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
            📋 Listado de Solicitudes
            {solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                {solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length} nuevas
              </span>
            )}
          </h2>

          {solicitudes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className={`text-sm uppercase tracking-wider border-b ${darkMode ? 'text-gray-400 border-gray-700' : 'text-gray-400 border-gray-200'}`}>
                    <th className="pb-3 font-medium">Mascota</th>
                    <th className="pb-3 font-medium">Interesado</th>
                    <th className="pb-3 font-medium">Mensaje</th>
                    <th className="pb-3 font-medium">Estado</th>
                    <th className="pb-3 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : ''}`}>
                  {solicitudes.map((sol) => (
                    <tr key={sol._id} className={`transition-colors ${darkMode ? 'hover:bg-gray-800' : 'group hover:bg-gray-50'}`}>
                      <td className={`py-4 font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                        {sol.mascotaId?.nombre || 'Mascota'}
                      </td>
                      <td className="py-4">
                        <div className={`font-bold ${darkMode ? 'text-white' : ''}`}>{sol.adoptanteId?.nombre || 'Usuario'}</div>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-400'}`}>{sol.adoptanteId?.correo}</div>
                      </td>
                      <td className={`py-4 text-sm max-w-xs truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {getPreguntasAdicionales(sol.preguntasAdicionales)}
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getEstadoBadge(sol.estadoSolicitud)}`}>
                          {sol.estadoSolicitud}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <button 
                          onClick={() => navigate(`/solicitud/${sol._id}`)}
                          className={`font-bold text-sm px-4 py-2 rounded-lg transition-all transform hover:scale-105 ${darkMode ? 'text-blue-400 bg-blue-950/30 hover:bg-blue-950/50' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'}`}
                        >
                          Ver Detalles →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No tienes solicitudes pendientes</p>
              <p className={`text-sm mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Las solicitudes aparecerán aquí cuando alguien esté interesado en adoptar</p>
            </div>
          )}
        </div>

        {/* Botón volver */}
        <button
          onClick={() => navigate('/dashboard-rescatista')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          ← Volver al Dashboard
        </button>
      </div>
    </DashboardLayout>
  );
}
