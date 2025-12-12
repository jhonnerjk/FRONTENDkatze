import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import solicitudEliminacionService from '../services/solicitudEliminacionService';
import solicitudCambioRolService from '../services/solicitudCambioRolService';
import authService from '../services/authService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/UI/LoadingSpinner';

export default function ConfiguracionPage() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  
  const [showModalEliminar, setShowModalEliminar] = useState(false);
  const [showModalCambioRol, setShowModalCambioRol] = useState(false);
  const [razonEliminacion, setRazonEliminacion] = useState('');
  const [detalles, setDetalles] = useState('');
  const [motivacionRol, setMotivacionRol] = useState('');
  const [detallesRol, setDetallesRol] = useState('');
  const [loading, setLoading] = useState(false);
  const [solicitudExistente, setSolicitudExistente] = useState(null);
  const [solicitudCambioRolExistente, setSolicitudCambioRolExistente] = useState(null);
  const [perfil, setPerfil] = useState(null);

  const cargarSolicitud = async () => {
    try {
      const solicitud = await solicitudEliminacionService.getMiSolicitud();
      setSolicitudExistente(solicitud);
    } catch (error) {
      // Error esperado si no hay solicitud
      console.log('No hay solicitud de eliminación:', error.response?.status);
      setSolicitudExistente(null);
    }
  };

  const cargarPerfil = async () => {
    try {
      const data = await authService.getProfile();
      setPerfil(data);
    } catch (error) {
      console.error('Error cargando perfil:', error);
    }
  };

  const cargarSolicitudCambioRol = async () => {
    try {
      const solicitud = await solicitudCambioRolService.getMiSolicitud();
      setSolicitudCambioRolExistente(solicitud);
    } catch {
      setSolicitudCambioRolExistente(null);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    cargarPerfil();
    cargarSolicitud();
    cargarSolicitudCambioRol();
  }, [isAuthenticated, navigate]);

  // Escuchar eventos de Socket.io para notificaciones de cambio de rol
  useEffect(() => {
    const socket = io('http://localhost:5000');

    // Notificación cuando la solicitud es aprobada
    socket.on('solicitud-cambio-rol-aprobada', (data) => {
      if (data.usuarioId === user?._id) {
        toast.success(
          () => (
            <div className="space-y-2">
              <p className="font-bold text-lg">🎉 ¡Solicitud Aprobada!</p>
              <p>{data.mensaje}</p>
            </div>
          ),
          {
            duration: 5000,
            icon: '🚑'
          }
        );
        // Recargar la solicitud después de 2 segundos
        setTimeout(() => cargarSolicitudCambioRol(), 2000);
      }
    });

    // Notificación cuando la solicitud es rechazada
    socket.on('solicitud-cambio-rol-rechazada', (data) => {
      if (data.usuarioId === user?._id) {
        toast.error(
          () => (
            <div className="space-y-2">
              <p className="font-bold text-lg">❌ Solicitud Revisada</p>
              <p>{data.mensaje}</p>
            </div>
          ),
          {
            duration: 5000,
          }
        );
        // Recargar la solicitud después de 2 segundos
        setTimeout(() => cargarSolicitudCambioRol(), 2000);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]);

  const handleCerrarSesion = () => {
    if (window.confirm('¿Deseas cerrar tu sesión?')) {
      logout();
      navigate('/login');
      toast.success('Sesión cerrada ✅');
    }
  };

  const handleSubmitEliminar = async (e) => {
    e.preventDefault();
    
    if (!razonEliminacion) {
      toast.error('Por favor selecciona una razón');
      return;
    }

    setLoading(true);
    try {
      await solicitudEliminacionService.crear(razonEliminacion, detalles);
      
      // Esperar 2 segundos para mostrar el loader
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setLoading(false); // Cerrar loader primero
      toast.success('Solicitud enviada al administrador');
      setShowModalEliminar(false);
      setRazonEliminacion('');
      setDetalles('');
      await cargarSolicitud();
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.mensaje || 'Error al enviar solicitud');
    }
  };

  const handleCancelarSolicitud = async () => {
    if (window.confirm('¿Deseas cancelar tu solicitud de eliminación?')) {
      try {
        await solicitudEliminacionService.cancelar();
        toast.success('Solicitud cancelada');
        setSolicitudExistente(null);
      } catch {
        toast.error('Error al cancelar solicitud');
      }
    }
  };

  const handleOpenCambioRolModal = async () => {
    const perfilActual = await authService.getProfile();
    setPerfil(perfilActual);

    const faltantes = [];
    if (!perfilActual?.telefono) faltantes.push('teléfono');
    if (!perfilActual?.direccion) faltantes.push('dirección');

    if (faltantes.length) {
      toast.error(`Completa tu ${faltantes.join(' y ')} en tu perfil antes de enviar la solicitud.`);
      navigate('/perfil');
      return;
    }

    setShowModalCambioRol(true);
  };

  const handleSubmitCambioRol = async (e) => {
    e.preventDefault();
    
    if (!motivacionRol.trim()) {
      toast.error('Por favor cuéntanos tu motivación');
      return;
    }

    const perfilActual = perfil || await authService.getProfile();
    setPerfil(perfilActual);

    if (!perfilActual?.telefono || !perfilActual?.direccion) {
      toast.error('Debes completar tu teléfono y dirección en tu perfil antes de enviar la solicitud.');
      navigate('/perfil');
      return;
    }

    setLoading(true);
    try {
      await solicitudCambioRolService.crear(motivacionRol, detallesRol);
      
      // Esperar 2 segundos para mostrar el loader
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setLoading(false);
      toast.success('Solicitud enviada al administrador');
      setShowModalCambioRol(false);
      setMotivacionRol('');
      setDetallesRol('');
      await cargarSolicitudCambioRol();
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.mensaje || 'Error al enviar solicitud');
    }
  };

  const handleCancelarSolicitudCambioRol = async () => {
    if (window.confirm('¿Deseas cancelar tu solicitud de cambio de rol?')) {
      try {
        await solicitudCambioRolService.cancelar();
        toast.success('Solicitud cancelada');
        setSolicitudCambioRolExistente(null);
      } catch {
        toast.error('Error al cancelar solicitud');
      }
    }
  };

  return (
    <>
      {loading && <LoadingSpinner message="Enviando solicitud..." />}
      <DashboardLayout>
        <div className="space-y-8">
        {/* Header */}
        <div className={`rounded-2xl p-8 text-white ${darkMode ? 'bg-gradient-to-r from-[#ec7113] via-[#8a4100] to-[#1f1f1f]' : 'bg-gradient-to-r from-[#ec7113] to-orange-500'}`}>
          <h1 className="text-3xl font-bold mb-2">⚙️ Configuración</h1>
          <p className="text-lg opacity-90">Personaliza tu experiencia en KATZE</p>
        </div>

        {/* Información de Cuenta */}
        <div className={`rounded-2xl shadow-lg p-8 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-blue-50 border-blue-200'}`}>
          <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-blue-900'}`}>
            ℹ️ Mi Información
          </h2>
          
          <div className="space-y-4">
            <div className={`flex justify-between items-center p-4 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
              <div>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Nombre</p>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{user?.nombre}</p>
              </div>
            </div>

            <div className={`flex justify-between items-center p-4 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
              <div>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Email</p>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{user?.correo}</p>
              </div>
            </div>

            <div className={`flex justify-between items-center p-4 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
              <div>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tipo de Usuario</p>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{user?.tipoUsuario}</p>
              </div>
              <span className="px-3 py-1 bg-[#ec7113] text-white text-xs rounded-full font-bold">
                {user?.tipoUsuario}
              </span>
            </div>
          </div>

          <p className={`mt-6 text-sm p-4 rounded-lg ${darkMode ? 'text-gray-300 bg-gray-800 border border-gray-700' : 'text-gray-600 bg-white'}`}>
            📝 Para cambiar tu email o contraseña, ve a <strong>Mi Perfil</strong> en el menú lateral
          </p>
        </div>

        {/* Cambio de Rol */}
        {user?.tipoUsuario === 'Adoptante' && (
          <div className={`rounded-2xl shadow-lg p-8 border ${darkMode ? 'bg-green-950/30 border-green-900' : 'bg-green-50 border-green-200'}`}>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-green-300' : 'text-green-900'}`}>
              🚑 Convertirse en Rescatista
            </h2>
            
            <p className={`mb-6 ${darkMode ? 'text-green-300' : 'text-green-800'}`}>
              ¿Quieres ayudar a rescatar gatos? Solicita cambiar tu rol a Rescatista y un administrador revisará tu solicitud.
            </p>

            {!solicitudCambioRolExistente ? (
              <button
                onClick={handleOpenCambioRolModal}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105"
              >
                🚑 Quiero ser Rescatista
              </button>
            ) : solicitudCambioRolExistente.estado === 'Pendiente' ? (
              <div className={`rounded-lg p-4 ${darkMode ? 'bg-yellow-950/50 border border-yellow-700' : 'bg-yellow-50 border border-yellow-200'}`}>
                <p className={`font-bold ${darkMode ? 'text-yellow-300' : 'text-yellow-800'}`}>⏳ Solicitud Pendiente</p>
                <p className={`text-sm mt-2 ${darkMode ? 'text-yellow-200' : 'text-yellow-700'}`}>Tu solicitud está siendo revisada por un administrador.</p>
                <button
                  onClick={handleCancelarSolicitudCambioRol}
                  className="mt-4 w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-lg transition"
                >
                  Cancelar Solicitud
                </button>
              </div>
            ) : solicitudCambioRolExistente.estado === 'Aprobada' ? (
              <div className={`rounded-lg p-4 ${darkMode ? 'bg-green-950/50 border border-green-700' : 'bg-green-50 border border-green-200'}`}>
                <p className={`font-bold ${darkMode ? 'text-green-300' : 'text-green-800'}`}>✅ ¡Bienvenido Rescatista!</p>
                <p className={`text-sm mt-2 ${darkMode ? 'text-green-200' : 'text-green-700'}`}>Tu rol ha sido cambiado a Rescatista. Recarga la página para ver los cambios.</p>
              </div>
            ) : (
              <div className={`rounded-lg p-4 ${darkMode ? 'bg-red-950/50 border border-red-700' : 'bg-red-50 border border-red-200'}`}>
                <p className={`font-bold ${darkMode ? 'text-red-300' : 'text-red-800'}`}>❌ Solicitud Rechazada</p>
                <p className={`text-sm mt-2 ${darkMode ? 'text-red-200' : 'text-red-700'}`}>
                  {solicitudCambioRolExistente.respuestaAdmin?.comentario}
                </p>
                <button
                  onClick={() => setShowModalCambioRol(true)}
                  className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
                >
                  Enviar Nueva Solicitud
                </button>
              </div>
            )}
          </div>
        )}

        {/* Zona de Peligro */}
        <div className={`rounded-2xl shadow-lg p-8 border-2 ${darkMode ? 'bg-red-950/30 border-red-900' : 'bg-red-50 border-red-300'}`}>
          <h2 className={`text-2xl font-bold mb-6 flex items-center gap-2 ${darkMode ? 'text-red-300' : 'text-red-900'}`}>
            ⚠️ Zona de Peligro
          </h2>
          
          <p className={`mb-6 ${darkMode ? 'text-red-300' : 'text-red-800'}`}>
            Acciones que no se pueden deshacer. Por favor, sé muy cuidadoso.
          </p>

          <div className="space-y-4">
            {/* Cerrar sesión */}
            <button
              onClick={handleCerrarSesion}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105"
            >
              🚪 Cerrar Sesión
            </button>

            {/* Estado de solicitud de eliminación */}
            {solicitudExistente && (solicitudExistente.estado === 'Pendiente' || solicitudExistente.estado === 'Aprobada') ? (
              <div className={`p-4 rounded-lg border-2 ${
                solicitudExistente.estado === 'Pendiente' ? (darkMode ? 'bg-yellow-950/30 border-yellow-700' : 'bg-yellow-50 border-yellow-300') :
                (darkMode ? 'bg-green-950/30 border-green-700' : 'bg-green-50 border-green-300')
              }`}>
                <p className={`font-bold mb-2 ${
                  solicitudExistente.estado === 'Pendiente' ? (darkMode ? 'text-yellow-300' : 'text-yellow-900') :
                  (darkMode ? 'text-green-300' : 'text-green-900')
                }`}>
                  {solicitudExistente.estado === 'Pendiente' && '⏳ Solicitud Pendiente de Aprobación'}
                  {solicitudExistente.estado === 'Aprobada' && '✅ Solicitud Aprobada'}
                </p>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Razón: {solicitudExistente.razonEliminacion}
                </p>
                {solicitudExistente.detalles && (
                  <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Detalles: {solicitudExistente.detalles}
                  </p>
                )}
                {solicitudExistente.respuestaAdmin?.comentario && (
                  <div className={`mt-4 p-4 rounded-xl border ${
                    darkMode ? 'bg-gray-900 border-gray-700 text-gray-100' : 'bg-white border-gray-200 text-gray-800'
                  }`}>
                    <p className={`text-xs uppercase font-bold mb-1 ${darkMode ? 'text-orange-300' : 'text-orange-700'}`}>
                      Mensaje del administrador
                    </p>
                    <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                      {solicitudExistente.respuestaAdmin.comentario}
                    </p>
                  </div>
                )}
                {solicitudExistente.estado === 'Pendiente' && (
                  <button
                    onClick={handleCancelarSolicitud}
                    className="mt-3 text-sm px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition"
                  >
                    Cancelar solicitud
                  </button>
                )}
              </div>
            ) : solicitudExistente && solicitudExistente.estado === 'Rechazada' ? (
              /* Si fue rechazada, mostrar el mensaje y permitir enviar otra */
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border-2 ${darkMode ? 'bg-red-950/30 border-red-700' : 'bg-red-50 border-red-300'}`}>
                  <p className={`font-bold mb-2 ${darkMode ? 'text-red-300' : 'text-red-900'}`}>
                    ❌ Solicitud Rechazada
                  </p>
                  <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Razón: {solicitudExistente.razonEliminacion}
                  </p>
                  {solicitudExistente.detalles && (
                    <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Detalles: {solicitudExistente.detalles}
                    </p>
                  )}
                  {solicitudExistente.respuestaAdmin?.comentario && (
                    <div className={`mt-4 p-4 rounded-xl border ${
                      darkMode ? 'bg-gray-900 border-gray-700 text-gray-100' : 'bg-white border-gray-200 text-gray-800'
                    }`}>
                      <p className={`text-xs uppercase font-bold mb-1 ${darkMode ? 'text-orange-300' : 'text-orange-700'}`}>
                        Mensaje del administrador
                      </p>
                      <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                        {solicitudExistente.respuestaAdmin.comentario}
                      </p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setShowModalEliminar(true)}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105"
                >
                  🗑️ Enviar Nueva Solicitud de Eliminación
                </button>
              </div>
            ) : (
              /* Eliminar cuenta */
              <button
                onClick={() => setShowModalEliminar(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-lg transition-all transform hover:scale-105"
              >
                🗑️ Eliminar Cuenta Permanentemente
              </button>
            )}

            <p className={`text-sm mt-4 p-4 rounded-lg border ${darkMode ? 'text-gray-300 bg-gray-800 border-gray-700' : 'text-gray-700 bg-white border-gray-200'}`}>
              💡 <strong>Importante:</strong> Al eliminar tu cuenta, se enviará una solicitud al administrador. Tu cuenta será eliminada permanentemente después de que sea aprobada.
            </p>
          </div>
        </div>

        {/* Botón volver */}
        <button
          onClick={() => navigate('/dashboard')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          ← Volver al Dashboard
        </button>
      </div>

      {/* Modal Cambio de Rol */}
      {showModalCambioRol && !loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 p-4">
          <div className={`rounded-2xl max-w-md w-full p-8 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
              Solicitar Cambio a Rescatista
            </h2>

            <form onSubmit={handleSubmitCambioRol} className="space-y-4">
              {/* Motivación */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  ¿Por qué quieres ser Rescatista? *
                </label>
                <textarea
                  value={motivacionRol}
                  onChange={(e) => setMotivacionRol(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 resize-none ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  rows="3"
                  placeholder="Cuéntanos tu motivación..."
                  required
                />
              </div>

              {/* Detalles */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Detalles adicionales (opcional)
                </label>
                <textarea
                  value={detallesRol}
                  onChange={(e) => setDetallesRol(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-green-500 resize-none ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  rows="3"
                  placeholder="Experiencia rescatando animales, ubicación, etc..."
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModalCambioRol(false)}
                  className={`flex-1 px-4 py-3 rounded-lg font-bold transition ${
                    darkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition"
                >
                  Enviar Solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar Cuenta */}
      {showModalEliminar && !loading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 p-4">
          <div className={`rounded-2xl max-w-md w-full p-8 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
              Solicitar Eliminación de Cuenta
            </h2>

            <form onSubmit={handleSubmitEliminar} className="space-y-4">
              {/* Razón */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  ¿Por qué deseas eliminar tu cuenta? *
                </label>
                <select
                  value={razonEliminacion}
                  onChange={(e) => setRazonEliminacion(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  required
                >
                  <option value="">-- Selecciona una razón --</option>
                  <option value="Ya no uso la aplicacion">Ya no uso la aplicación</option>
                  <option value="Problemas de privacidad">Problemas de privacidad</option>
                  <option value="Cambio de plataforma">Cambio de plataforma</option>
                  <option value="Razones personales">Razones personales</option>
                  <option value="Otra">Otra</option>
                </select>
              </div>

              {/* Detalles */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Cuéntanos más (opcional)
                </label>
                <textarea
                  value={detalles}
                  onChange={(e) => setDetalles(e.target.value.slice(0, 500))}
                  placeholder="Ayúdanos a mejorar compartiendo tus comentarios..."
                  maxLength={500}
                  className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#ec7113] resize-none ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  rows="3"
                />
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  {detalles.length}/500 caracteres
                </p>
              </div>

              {/* Advertencia */}
              <div className={`p-4 rounded-lg border-2 ${darkMode ? 'bg-red-950/20 border-red-800 text-red-300' : 'bg-red-50 border-red-300 text-red-900'}`}>
                <p className="text-sm font-bold">⚠️ Advertencia</p>
                <p className="text-xs mt-2">
                  Una vez eliminada, tu cuenta y todos tus datos serán removidos permanentemente. Este proceso no puede ser reversible.
                </p>
              </div>

              {/* Botones */}
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModalEliminar(false)}
                  className={`flex-1 py-2 rounded-lg font-bold transition ${
                    darkMode ? 'bg-gray-800 text-gray-200 hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !razonEliminacion}
                  className={`flex-1 py-2 rounded-lg font-bold text-white transition disabled:opacity-50 ${
                    loading ? 'bg-gray-400' : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {loading ? 'Enviando...' : 'Enviar Solicitud'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
    </>
  );
}
