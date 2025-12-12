import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import solicitudCambioRolService from '../services/solicitudCambioRolService';
import toast from 'react-hot-toast';

export default function AdminCambioRol() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [comentarioRespuesta, setComentarioRespuesta] = useState('');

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
      const res = await solicitudCambioRolService.obtenerTodas();
      setSolicitudes(res || []);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
      toast.error('Error cargando solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const solicitudesFiltradas = solicitudes.filter(s => {
    if (filtroEstado === 'Todos') return true;
    if (filtroEstado === 'Pendientes') return s.estado === 'Pendiente';
    if (filtroEstado === 'Aprobadas') return s.estado === 'Aprobada';
    if (filtroEstado === 'Rechazadas') return s.estado === 'Rechazada';
    return true;
  });

  const estadísticas = {
    total: solicitudes.length,
    pendientes: solicitudes.filter(s => s.estado === 'Pendiente').length,
    aprobadas: solicitudes.filter(s => s.estado === 'Aprobada').length,
    rechazadas: solicitudes.filter(s => s.estado === 'Rechazada').length,
  };

  const handleAprobar = async (solicitudId) => {
    if (!window.confirm('¿Estás seguro de que quieres aprobar esta solicitud?')) return;

    try {
      await solicitudCambioRolService.aprobar(solicitudId, comentarioRespuesta);
      toast.success('Solicitud aprobada ✅');
      setSolicitudSeleccionada(null);
      setComentarioRespuesta('');
      await cargarSolicitudes();
    } catch {
      toast.error('Error al aprobar solicitud');
    }
  };

  const handleRechazar = async (solicitudId) => {
    if (!window.confirm('¿Estás seguro de que quieres rechazar esta solicitud?')) return;

    try {
      await solicitudCambioRolService.rechazar(solicitudId, comentarioRespuesta);
      toast.success('Solicitud rechazada ❌');
      setSolicitudSeleccionada(null);
      setComentarioRespuesta('');
      await cargarSolicitudes();
    } catch {
      toast.error('Error al rechazar solicitud');
    }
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
        {/* Header con gradiente */}
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">🚑 Cambio de Rol a Rescatista</h1>
          <p className="text-lg opacity-90">Gestiona las solicitudes de usuarios que quieren ser rescatistas</p>
        </div>

        {/* Estadísticas con diseño moderno */}
        <div className="grid grid-cols-4 gap-4">
          <div className={`rounded-xl shadow-lg p-6 text-center border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-100'}`}>
            <p className={`text-3xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{estadísticas.total}</p>
            <p className={`text-sm mt-2 font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
          </div>
          <div className={`rounded-xl shadow-lg p-6 text-center border ${darkMode ? 'bg-amber-950/30 border-amber-700' : 'bg-amber-50 border-amber-200'}`}>
            <p className={`text-3xl font-bold ${darkMode ? 'text-amber-400' : 'text-amber-600'}`}>{estadísticas.pendientes}</p>
            <p className={`text-sm mt-2 font-semibold ${darkMode ? 'text-amber-300' : 'text-amber-700'}`}>Pendientes</p>
          </div>
          <div className={`rounded-xl shadow-lg p-6 text-center border ${darkMode ? 'bg-emerald-950/30 border-emerald-700' : 'bg-emerald-50 border-emerald-200'}`}>
            <p className={`text-3xl font-bold ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>{estadísticas.aprobadas}</p>
            <p className={`text-sm mt-2 font-semibold ${darkMode ? 'text-emerald-300' : 'text-emerald-700'}`}>Aprobadas</p>
          </div>
          <div className={`rounded-xl shadow-lg p-6 text-center border ${darkMode ? 'bg-rose-950/30 border-rose-700' : 'bg-rose-50 border-rose-200'}`}>
            <p className={`text-3xl font-bold ${darkMode ? 'text-rose-400' : 'text-rose-600'}`}>{estadísticas.rechazadas}</p>
            <p className={`text-sm mt-2 font-semibold ${darkMode ? 'text-rose-300' : 'text-rose-700'}`}>Rechazadas</p>
          </div>
        </div>

        {/* Filtro mejorado */}
        <div>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={`px-4 py-3 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-green-600 transition ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white border border-gray-300 text-gray-900'}`}
          >
            <option value="Todos">Todos</option>
            <option value="Pendientes">⏳ Pendientes</option>
            <option value="Aprobadas">✅ Aprobadas</option>
            <option value="Rechazadas">❌ Rechazadas</option>
          </select>
        </div>

        {/* Layout de dos secciones */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de solicitudes - Sidebar */}
          <div className="space-y-4 max-h-[700px] overflow-y-auto lg:col-span-1 order-2 lg:order-1">
            {solicitudesFiltradas.length > 0 ? (
              solicitudesFiltradas.map((sol) => (
                <div
                  key={sol._id}
                  onClick={() => setSolicitudSeleccionada(sol)}
                  className={`rounded-xl shadow-md p-5 cursor-pointer transition-all duration-200 ${
                    solicitudSeleccionada?._id === sol._id
                      ? darkMode ? 'bg-green-950/50 border-2 border-green-600 ring-2 ring-green-500/30' : 'bg-green-50 border-2 border-green-600 ring-2 ring-green-100'
                      : darkMode ? 'bg-gray-900 border border-gray-700 hover:border-green-600/50 hover:shadow-lg' : 'bg-white border border-gray-200 hover:border-green-300 hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      {/* Avatar */}
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white ${
                        sol.estado === 'Pendiente' ? 'bg-gradient-to-br from-amber-500 to-orange-600'
                          : sol.estado === 'Aprobada' ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                          : 'bg-gradient-to-br from-rose-500 to-red-600'
                      }`}>
                        {sol.usuarioId?.nombre?.charAt(0).toUpperCase()}
                      </div>
                      
                      {/* Info */}
                      <div>
                        <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {sol.usuarioId?.nombre}
                        </h3>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {new Date(sol.createdAt).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}
                        </p>
                      </div>
                    </div>
                    
                    {/* Badge de estado */}
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ml-2 ${
                      sol.estado === 'Pendiente'
                        ? (darkMode ? 'bg-amber-950/50 text-amber-300 border border-amber-700' : 'bg-amber-100 text-amber-800 border border-amber-300')
                        : sol.estado === 'Aprobada'
                        ? (darkMode ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-700' : 'bg-emerald-100 text-emerald-800 border border-emerald-300')
                        : (darkMode ? 'bg-rose-950/50 text-rose-300 border border-rose-700' : 'bg-rose-100 text-rose-800 border border-rose-300')
                    }`}>
                      {sol.estado}
                    </span>
                  </div>
                  
                  {/* Motivación preview */}
                  <p className={`text-sm mt-3 line-clamp-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    💬 {sol.motivacion}
                  </p>
                </div>
              ))
            ) : (
              <div className={`text-center p-12 rounded-xl ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                <p className="text-lg font-semibold">No hay solicitudes con este filtro</p>
              </div>
            )}
          </div>

          {/* Panel de detalle - EXPANDIDO */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            {solicitudSeleccionada ? (
              <div className={`rounded-2xl shadow-2xl p-8 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'}`}>
                {/* Header con info del usuario */}
                <div className="mb-8 pb-6 border-b border-gray-700">
                  <div className="flex items-center gap-6 mb-6">
                    {/* Avatar grande */}
                    <div className={`w-24 h-24 rounded-2xl flex items-center justify-center text-4xl font-bold text-white shadow-lg ${
                      solicitudSeleccionada.estado === 'Pendiente' ? 'bg-gradient-to-br from-amber-500 to-orange-600'
                        : solicitudSeleccionada.estado === 'Aprobada' ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                        : 'bg-gradient-to-br from-rose-500 to-red-600'
                    }`}>
                      {solicitudSeleccionada.usuarioId?.nombre?.charAt(0).toUpperCase()}
                    </div>
                    
                    {/* Info principal */}
                    <div className="flex-1">
                      <h2 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {solicitudSeleccionada.usuarioId?.nombre}
                      </h2>
                      <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Solicitud enviada: {new Date(solicitudSeleccionada.createdAt).toLocaleDateString('es-MX', { 
                          day: '2-digit', 
                          month: 'long', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      
                      {/* Badge de estado grande */}
                      <div className="flex gap-4 items-center">
                        <span className={`px-6 py-2 rounded-full text-sm font-bold ${
                          solicitudSeleccionada.estado === 'Pendiente'
                            ? (darkMode ? 'bg-amber-950/50 text-amber-300 border-2 border-amber-700' : 'bg-amber-100 text-amber-800 border-2 border-amber-300')
                            : solicitudSeleccionada.estado === 'Aprobada'
                            ? (darkMode ? 'bg-emerald-950/50 text-emerald-300 border-2 border-emerald-700' : 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300')
                            : (darkMode ? 'bg-rose-950/50 text-rose-300 border-2 border-rose-700' : 'bg-rose-100 text-rose-800 border-2 border-rose-300')
                        }`}>
                          {solicitudSeleccionada.estado === 'Pendiente' ? '⏳' : solicitudSeleccionada.estado === 'Aprobada' ? '✅' : '❌'} {solicitudSeleccionada.estado}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grid de información - Mejorado */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  {/* Correo - Full Width */}
                  <div className={`lg:col-span-2 p-6 rounded-xl border transition-all hover:shadow-md ${darkMode ? 'bg-gradient-to-br from-blue-950/40 to-blue-900/20 border-blue-700/50' : 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">✉️</span>
                      <p className={`text-xs uppercase font-bold tracking-widest ${darkMode ? 'text-blue-300' : 'text-blue-700'}`}>
                        Correo Electrónico
                      </p>
                    </div>
                    <p className={`text-sm md:text-base font-mono break-all leading-relaxed ${darkMode ? 'text-blue-100' : 'text-blue-900'}`}>
                      {solicitudSeleccionada.usuarioId?.correo}
                    </p>
                  </div>

                  {/* Teléfono */}
                  <div className={`p-6 rounded-xl border transition-all hover:shadow-md ${darkMode ? 'bg-gradient-to-br from-purple-950/40 to-purple-900/20 border-purple-700/50' : 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">📱</span>
                      <p className={`text-xs uppercase font-bold tracking-widest ${darkMode ? 'text-purple-300' : 'text-purple-700'}`}>
                        Teléfono
                      </p>
                    </div>
                    <p className={`text-lg font-semibold font-mono ${
                      solicitudSeleccionada.usuarioId?.telefono 
                        ? (darkMode ? 'text-purple-100' : 'text-purple-900')
                        : (darkMode ? 'text-gray-500' : 'text-gray-400')
                    }`}>
                      {solicitudSeleccionada.usuarioId?.telefono || 'No proporcionado'}
                    </p>
                  </div>

                  {/* Dirección */}
                  <div className={`p-6 rounded-xl border transition-all hover:shadow-md ${darkMode ? 'bg-gradient-to-br from-amber-950/40 to-amber-900/20 border-amber-700/50' : 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200'}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">📍</span>
                      <p className={`text-xs uppercase font-bold tracking-widest ${darkMode ? 'text-amber-300' : 'text-amber-700'}`}>
                        Dirección
                      </p>
                    </div>
                    <p className={`text-sm leading-relaxed line-clamp-3 ${
                      (solicitudSeleccionada.usuarioId?.direccion?.ciudad || solicitudSeleccionada.usuarioId?.direccion)
                        ? (darkMode ? 'text-amber-100' : 'text-amber-900')
                        : (darkMode ? 'text-gray-500' : 'text-gray-400')
                    }`}>
                      {typeof solicitudSeleccionada.usuarioId?.direccion === 'string' 
                        ? (solicitudSeleccionada.usuarioId?.direccion || 'No proporcionada')
                        : (solicitudSeleccionada.usuarioId?.direccion?.ciudad || 'No proporcionada')}
                    </p>
                  </div>
                </div>

                {/* Secciones de contenido - Rediseñadas */}
                <div className="space-y-6 mb-8">
                  {/* Motivación */}
                  <div className={`p-6 rounded-xl border-l-4 transition-all ${darkMode ? 'bg-gradient-to-r from-indigo-950/30 to-indigo-900/10 border-indigo-500' : 'bg-gradient-to-r from-indigo-50 to-indigo-100/50 border-indigo-400'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl">💭</span>
                      <p className={`text-sm uppercase font-bold tracking-widest ${darkMode ? 'text-indigo-300' : 'text-indigo-700'}`}>
                        Motivación
                      </p>
                    </div>
                    <p className={`text-base leading-relaxed ${darkMode ? 'text-indigo-100' : 'text-indigo-900'}`}>
                      {solicitudSeleccionada.motivacion}
                    </p>
                  </div>

                  {/* Detalles adicionales */}
                  {solicitudSeleccionada.detalles && (
                    <div className={`p-6 rounded-xl border-l-4 transition-all ${darkMode ? 'bg-gradient-to-r from-cyan-950/30 to-cyan-900/10 border-cyan-500' : 'bg-gradient-to-r from-cyan-50 to-cyan-100/50 border-cyan-400'}`}>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-2xl">📝</span>
                        <p className={`text-sm uppercase font-bold tracking-widest ${darkMode ? 'text-cyan-300' : 'text-cyan-700'}`}>
                          Información Adicional
                        </p>
                      </div>
                      <p className={`text-base leading-relaxed ${darkMode ? 'text-cyan-100' : 'text-cyan-900'}`}>
                        {solicitudSeleccionada.detalles}
                      </p>
                    </div>
                  )}

                  {/* Respuesta del admin */}
                  {solicitudSeleccionada.respuestaAdmin && (
                    <div className={`p-6 rounded-xl border-l-4 transition-all ${
                      solicitudSeleccionada.estado === 'Aprobada'
                        ? (darkMode ? 'bg-gradient-to-r from-emerald-950/30 to-emerald-900/10 border-emerald-500' : 'bg-gradient-to-r from-emerald-50 to-emerald-100/50 border-emerald-400')
                        : (darkMode ? 'bg-gradient-to-r from-rose-950/30 to-rose-900/10 border-rose-500' : 'bg-gradient-to-r from-rose-50 to-rose-100/50 border-rose-400')
                    }`}>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-2xl">{solicitudSeleccionada.estado === 'Aprobada' ? '✅' : '❌'}</span>
                        <p className={`text-sm uppercase font-bold tracking-widest ${
                          solicitudSeleccionada.estado === 'Aprobada'
                            ? (darkMode ? 'text-emerald-300' : 'text-emerald-700')
                            : (darkMode ? 'text-rose-300' : 'text-rose-700')
                        }`}>
                          Respuesta del Administrador
                        </p>
                      </div>
                      <p className={`text-base leading-relaxed mb-3 ${
                        solicitudSeleccionada.estado === 'Aprobada'
                          ? (darkMode ? 'text-emerald-100' : 'text-emerald-900')
                          : (darkMode ? 'text-rose-100' : 'text-rose-900')
                      }`}>
                        {solicitudSeleccionada.respuestaAdmin.comentario}
                      </p>
                      <p className={`text-xs font-semibold ${
                        solicitudSeleccionada.estado === 'Aprobada'
                          ? (darkMode ? 'text-emerald-300/60' : 'text-emerald-600/60')
                          : (darkMode ? 'text-rose-300/60' : 'text-rose-600/60')
                      }`}>
                        📅 {new Date(solicitudSeleccionada.respuestaAdmin.fechaRespuesta).toLocaleDateString('es-MX', { 
                          day: '2-digit', 
                          month: 'long', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  )}
                </div>

                {/* Botones de acción - Mejorados */}
                {solicitudSeleccionada.estado === 'Pendiente' && (
                  <div className={`pt-6 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    <div className="mb-6">
                      <label className={`block text-sm font-bold mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        💬 Comentario Opcional
                      </label>
                      <textarea
                        value={comentarioRespuesta}
                        onChange={(e) => setComentarioRespuesta(e.target.value)}
                        placeholder="Ej: Excelente motivación, bienvenido al equipo rescatista..."
                        className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none text-sm transition-all ${
                          darkMode ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500 focus:border-green-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-green-400'
                        }`}
                        rows="3"
                      />
                    </div>

                    {/* Botones de acción */}
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => handleAprobar(solicitudSeleccionada._id)}
                        className="relative group px-6 py-3 rounded-xl font-bold text-white transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-600 group-hover:from-emerald-700 group-hover:to-green-700 transition-all duration-300"></div>
                        <div className="relative flex items-center justify-center gap-2">
                          <span className="text-lg">✅</span>
                          <span>Aprobar</span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleRechazar(solicitudSeleccionada._id)}
                        className="relative group px-6 py-3 rounded-xl font-bold text-white transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-rose-600 to-red-600 group-hover:from-rose-700 group-hover:to-red-700 transition-all duration-300"></div>
                        <div className="relative flex items-center justify-center gap-2">
                          <span className="text-lg">❌</span>
                          <span>Rechazar</span>
                        </div>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className={`rounded-2xl shadow-lg p-12 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'}`}>
                <p className={`text-xl font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  👈 Selecciona una solicitud para ver los detalles completos
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
