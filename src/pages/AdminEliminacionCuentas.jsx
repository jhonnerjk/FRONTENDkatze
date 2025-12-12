import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import solicitudEliminacionService from '../services/solicitudEliminacionService';
import toast from 'react-hot-toast';

export default function AdminEliminacionCuentas() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('Pendiente');
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [comentario, setComentario] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [statsEstado, setStatsEstado] = useState({ pendiente: 0, aprobada: 0, rechazada: 0 });

  useEffect(() => {
    if (!isAuthenticated || user?.tipoUsuario !== 'Administrador') {
      navigate('/login');
      return;
    }
    cargarSolicitudes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.tipoUsuario, navigate, filtroEstado]);

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);
      const data = await solicitudEliminacionService.getAll(filtroEstado === 'Todos' ? '' : filtroEstado);
      setSolicitudes(data);
      // Calcular stats para badges - usar TODA la data sin filtrar
      const allData = await solicitudEliminacionService.getAll('');
      const pend = allData.filter(s => s.estado === 'Pendiente').length;
      const apr = allData.filter(s => s.estado === 'Aprobada').length;
      const rec = allData.filter(s => s.estado === 'Rechazada').length;
      setStatsEstado({ pendiente: pend, aprobada: apr, rechazada: rec });
    } catch {
      toast.error('Error cargando solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const handleAprobar = async () => {
    if (!solicitudSeleccionada) return;
    setProcesando(true);
    try {
      await solicitudEliminacionService.aprobar(solicitudSeleccionada._id, comentario);
      toast.success('Solicitud aprobada - Cuenta eliminada ✅');
      setSolicitudSeleccionada(null);
      setComentario('');
      // Recargar solicitudes para actualizar stats
      await cargarSolicitudes();
    } catch {
      toast.error('Error al aprobar solicitud');
    } finally {
      setProcesando(false);
    }
  };

  const handleRechazar = async () => {
    if (!solicitudSeleccionada) return;
    setProcesando(true);
    try {
      await solicitudEliminacionService.rechazar(solicitudSeleccionada._id, comentario);
      toast.success('Solicitud rechazada ✅');
      setSolicitudSeleccionada(null);
      setComentario('');
      // Recargar solicitudes para actualizar stats
      await cargarSolicitudes();
    } catch {
      toast.error('Error al rechazar solicitud');
    } finally {
      setProcesando(false);
    }
  };

  const getEstadoColor = (estado) => {
    switch(estado) {
      case 'Pendiente': return darkMode ? 'bg-yellow-950/50 text-yellow-300' : 'bg-yellow-100 text-yellow-700';
      case 'Aprobada': return darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-700';
      case 'Rechazada': return darkMode ? 'bg-red-950/50 text-red-300' : 'bg-red-100 text-red-700';
      default: return darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-10">
        {/* Header con stats */}
        <div className={`rounded-2xl p-8 text-white overflow-hidden relative ${darkMode ? 'bg-gradient-to-r from-[#ec7113] via-[#8a4100] to-[#1f1f1f]' : 'bg-gradient-to-r from-[#ec7113] to-orange-500'}`}>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="uppercase text-xs tracking-[0.25em] opacity-80">Control</p>
              <h1 className="text-3xl font-extrabold">🗑️ Eliminación de Cuentas</h1>
              <p className="text-lg opacity-90">Revisa y responde solicitudes de usuarios que piden cerrar su cuenta.</p>
            </div>
            <div className="grid grid-cols-3 gap-3 min-w-[260px]">
              {[{label:'Pendientes', value: statsEstado.pendiente, color:'bg-amber-500'}, {label:'Aprobadas', value: statsEstado.aprobada, color:'bg-emerald-500'}, {label:'Rechazadas', value: statsEstado.rechazada, color:'bg-rose-500'}]
                .map((card) => (
                  <div key={card.label} className={`rounded-xl p-3 text-center shadow-lg ${card.color} bg-opacity-90`}>
                    <p className="text-xs uppercase font-semibold opacity-80">{card.label}</p>
                    <p className="text-2xl font-extrabold">{card.value}</p>
                  </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_20%,white,transparent_35%)]" />
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3">
          {['Todos', 'Pendiente', 'Aprobada', 'Rechazada'].map((estado) => {
            const active = filtroEstado === estado;
            return (
              <button
                key={estado}
                onClick={() => setFiltroEstado(estado)}
                className={`px-5 py-2 rounded-full text-sm font-bold transition shadow-sm ${
                  active
                    ? 'bg-[#ec7113] text-white shadow-orange-300/40'
                    : darkMode
                      ? 'bg-gray-800 text-gray-200 hover:bg-gray-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {estado}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-start">
          {/* Lista de Solicitudes */}
          <div className={`rounded-2xl border shadow-md ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
            {loading ? (
              <div className="p-10 text-center">
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Cargando solicitudes...</p>
              </div>
            ) : solicitudes.length === 0 ? (
              <div className="p-10 text-center">
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>No hay solicitudes para mostrar</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-800/20">
                {solicitudes.map((solicitud) => {
                  const active = solicitudSeleccionada?._id === solicitud._id;
                  return (
                    <button
                      key={solicitud._id}
                      onClick={() => setSolicitudSeleccionada(solicitud)}
                      className={`w-full text-left p-5 flex gap-4 transition ${
                        active
                          ? darkMode ? 'bg-gray-800/80 border-l-4 border-[#ec7113]' : 'bg-orange-50 border-l-4 border-[#ec7113]'
                          : darkMode ? 'hover:bg-gray-800/70' : 'hover:bg-orange-50'
                      }`}
                    >
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-bold ${darkMode ? 'bg-gray-800 text-orange-200' : 'bg-orange-100 text-orange-700'}`}>
                        {solicitud.usuarioId?.nombre?.[0] || 'U'}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                            {solicitud.usuarioId?.nombre}
                          </h3>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full ${getEstadoColor(solicitud.estado)}`}>
                            {solicitud.estado}
                          </span>
                        </div>
                        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{solicitud.usuarioId?.correo}</p>
                        <p className={`${darkMode ? 'text-gray-200' : 'text-gray-700'} text-sm line-clamp-2`}>
                          {solicitud.razonEliminacion} {solicitud.detalles ? '· ' + solicitud.detalles : ''}
                        </p>
                        <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          Enviado: {new Date(solicitud.createdAt).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Panel de detalle */}
          <div className={`rounded-2xl border shadow-md ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'} min-h-[420px]`}>
            {solicitudSeleccionada ? (
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={darkMode ? 'text-gray-400 text-xs uppercase' : 'text-gray-500 text-xs uppercase'}>Usuario</p>
                    <h2 className={`text-2xl font-extrabold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                      {solicitudSeleccionada.usuarioId?.nombre}
                    </h2>
                    <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                      {solicitudSeleccionada.usuarioId?.correo}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={darkMode ? 'text-gray-400 text-xs uppercase' : 'text-gray-500 text-xs uppercase'}>Estado</p>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getEstadoColor(solicitudSeleccionada.estado)}`}>
                      {solicitudSeleccionada.estado}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-100'}`}>
                    <p className={darkMode ? 'text-gray-400 text-xs uppercase' : 'text-gray-500 text-xs uppercase'}>Razón</p>
                    <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{solicitudSeleccionada.razonEliminacion}</p>
                    {solicitudSeleccionada.detalles && (
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} mt-2`}>{solicitudSeleccionada.detalles}</p>
                    )}
                  </div>
                  <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-100'}`}>
                    <p className={darkMode ? 'text-gray-400 text-xs uppercase' : 'text-gray-500 text-xs uppercase'}>Fecha</p>
                    <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                      {new Date(solicitudSeleccionada.createdAt).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>

                {solicitudSeleccionada.respuestaAdmin?.comentario && (
                  <div className={`p-4 rounded-xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-orange-50 border-orange-200'}`}>
                    <p className={darkMode ? 'text-gray-400 text-xs uppercase' : 'text-orange-700 text-xs uppercase'}>Respuesta previa</p>
                    <p className={darkMode ? 'text-gray-200' : 'text-[#221810]'}>{solicitudSeleccionada.respuestaAdmin.comentario}</p>
                  </div>
                )}

                {solicitudSeleccionada.estado === 'Pendiente' && (
                  <div className="space-y-3">
                    <label className={`block text-sm font-bold ${darkMode ? 'text-gray-200' : 'text-[#221810]'}`}>
                      Comentario (opcional)
                    </label>
                    <textarea
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder="Escribe un comentario para el usuario..."
                      className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#ec7113] resize-none ${
                        darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      rows="3"
                    />

                    <div className="grid sm:grid-cols-3 gap-3">
                      <button
                        onClick={() => setSolicitudSeleccionada(null)}
                        className={`py-3 rounded-lg font-bold transition ${
                          darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Cerrar
                      </button>
                      <button
                        onClick={handleRechazar}
                        disabled={procesando}
                        className={`py-3 rounded-lg font-bold text-white transition disabled:opacity-50 ${
                          procesando ? 'bg-gray-500' : 'bg-amber-500 hover:bg-amber-600'
                        }`}
                      >
                        {procesando ? 'Procesando...' : 'Rechazar'}
                      </button>
                      <button
                        onClick={handleAprobar}
                        disabled={procesando}
                        className={`py-3 rounded-lg font-bold text-white transition disabled:opacity-50 ${
                          procesando ? 'bg-gray-500' : 'bg-red-600 hover:bg-red-700'
                        }`}
                      >
                        {procesando ? 'Procesando...' : 'Aprobar y eliminar'}
                      </button>
                    </div>

                    <div className={`p-4 rounded-lg border ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                      <p className="text-sm">
                        💡 Al aprobar: la cuenta del usuario se elimina permanentemente junto con sus datos.
                      </p>
                    </div>
                  </div>
                )}

                {solicitudSeleccionada.estado !== 'Pendiente' && (
                  <div className={`p-4 rounded-lg border ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-700'}`}>
                    <p className="text-sm">Esta solicitud ya fue gestionada.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-10 text-center text-sm">
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Selecciona una solicitud para ver detalles.</p>
              </div>
            )}
          </div>
        </div>

        {/* Botón volver */}
        <button
          onClick={() => navigate('/admin/panel')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-900 text-white hover:bg-gray-800' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
        >
          ← Volver al Panel
        </button>
      </div>
    </DashboardLayout>
  );
}
