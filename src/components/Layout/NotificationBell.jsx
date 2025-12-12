import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import notificacionService from '../../services/notificacionService';
import toast from 'react-hot-toast';

export default function NotificationBell() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const { isAuthenticated } = useAuth();
  const [notificaciones, setNotificaciones] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [noLeidasCount, setNoLeidasCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      cargarNotificaciones();
      // Recargar cada 10 segundos
      const interval = setInterval(cargarNotificaciones, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const cargarNotificaciones = async () => {
    try {
      const nots = await notificacionService.obtenerNotificaciones();
      setNotificaciones(nots);
      const noLeidas = nots.filter(n => !n.leida).length;
      setNoLeidasCount(noLeidas);
    } catch (error) {
      console.error('Error cargando notificaciones:', error);
    }
  };

  const handleMarcarComoLeida = async (id) => {
    try {
      await notificacionService.marcarComoLeida(id);
      await cargarNotificaciones();
    } catch (error) {
      toast.error('Error al marcar como leída');
    }
  };

  const handleClickNotificacion = async (notif) => {
    // Marcar como leída si no lo está
    if (!notif.leida) {
      await handleMarcarComoLeida(notif._id);
    }
    
    // Si tiene referencia, navegar
    if (notif.referencia) {
      setShowDropdown(false);
      navigate(notif.referencia);
    }
  };

  const handleEliminarNotificacion = async (id) => {
    try {
      await notificacionService.eliminarNotificacion(id);
      toast.success('Notificación eliminada');
      await cargarNotificaciones();
    } catch (error) {
      toast.error('Error al eliminar notificación');
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className={`relative p-2 rounded-full transition-all ${
          darkMode 
            ? 'hover:bg-gray-800 text-gray-300' 
            : 'hover:bg-gray-100 text-gray-600'
        }`}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {noLeidasCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {noLeidasCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {showDropdown && (
        <div
          className={`absolute right-0 mt-2 w-96 rounded-xl shadow-2xl border overflow-hidden ${
            darkMode
              ? 'bg-gray-900 border-gray-700'
              : 'bg-white border-gray-200'
          }`}
        >
          {/* Header */}
          <div className={`px-6 py-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex justify-between items-center">
              <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                📬 Notificaciones
              </h3>
              {noLeidasCount > 0 && (
                <button
                  onClick={async () => {
                    await notificacionService.marcarTodasComoLeidas();
                    await cargarNotificaciones();
                    toast.success('Todas marcadas como leídas');
                  }}
                  className={`text-xs px-3 py-1 rounded-full font-semibold transition ${
                    darkMode
                      ? 'bg-blue-900 text-blue-300 hover:bg-blue-800'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  }`}
                >
                  Marcar todas
                </button>
              )}
            </div>
          </div>

          {/* Notificaciones List */}
          <div className="max-h-96 overflow-y-auto">
            {notificaciones.length > 0 ? (
              notificaciones.map((notif) => (
                <div
                  key={notif._id}
                  className={`px-6 py-4 border-b transition-all cursor-pointer ${
                    darkMode
                      ? notif.leida
                        ? 'bg-gray-800/30 border-gray-700 hover:bg-gray-800/50'
                        : 'bg-blue-900/20 border-gray-700 hover:bg-blue-900/30'
                      : notif.leida
                      ? 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                      : 'bg-blue-50 border-gray-200 hover:bg-blue-100'
                  }`}
                  onClick={() => handleClickNotificacion(notif)}
                >
                  <div className="flex gap-3">
                    <span className="text-2xl flex-shrink-0">{notif.icono}</span>
                    <div className="flex-1">
                      <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {notif.titulo}
                      </p>
                      <p className={`text-sm mt-1 leading-relaxed ${
                        darkMode ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {notif.mensaje}
                      </p>
                      <p className={`text-xs mt-2 ${
                        darkMode ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {new Date(notif.createdAt).toLocaleDateString('es-MX', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEliminarNotificacion(notif._id);
                      }}
                      className={`p-1 rounded transition ${
                        darkMode
                          ? 'hover:bg-gray-700 text-gray-500'
                          : 'hover:bg-gray-200 text-gray-400'
                      }`}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className={`px-6 py-8 text-center ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                <p>No hay notificaciones</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
