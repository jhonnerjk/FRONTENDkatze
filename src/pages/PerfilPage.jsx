import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import authService from '../services/authService';
import solicitudService from '../services/solicitudService';
import mascotaService from '../services/mascotaService';
import uploadService from '../services/uploadService';
import toast from 'react-hot-toast';

export default function PerfilPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Datos del formulario
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    fotoPerfil: ''
  });

  // Datos para mostrar
  const [misSolicitudes, setMisSolicitudes] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    totalSolicitudes: 0,
    aprobadas: 0,
    rechazadas: 0,
    pendientes: 0,
    totalMascotas: 0
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    cargarDatos();
  }, [isAuthenticated]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      // Cargar datos del usuario
      const profileData = await authService.getProfile();
      setFormData({
        nombre: profileData.nombre || '',
        telefono: profileData.telefono || '',
        direccion: typeof profileData.direccion === 'string' ? profileData.direccion : (profileData.direccion?.ciudad || ''),
        fotoPerfil: profileData.fotoPerfil || ''
      });

      // Cargar solicitudes
      let solicitudes = [];
      if (user?.tipoUsuario === 'Adoptante') {
        try {
          solicitudes = await solicitudService.getMisSolicitudes();
        } catch (error) {
          console.log('No hay solicitudes');
        }
      } else if (user?.tipoUsuario === 'Rescatista') {
        try {
          solicitudes = await solicitudService.getRecibidas();
        } catch (error) {
          console.log('No hay solicitudes');
        }
      }

      setMisSolicitudes(Array.isArray(solicitudes) ? solicitudes : []);

      // Calcular estadísticas
      if (user?.tipoUsuario === 'Adoptante') {
        setEstadisticas({
          totalSolicitudes: solicitudes.length,
          aprobadas: solicitudes.filter(s => s.estadoSolicitud === 'Aprobada').length,
          rechazadas: solicitudes.filter(s => s.estadoSolicitud === 'Rechazada').length,
          pendientes: solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length,
          totalMascotas: 0
        });
      } else if (user?.tipoUsuario === 'Rescatista') {
        try {
          const misMascotas = await mascotaService.getMyPets();
          const totalMascotas = Array.isArray(misMascotas) ? misMascotas.length : 0;
          
          setEstadisticas({
            totalSolicitudes: solicitudes.length,
            aprobadas: solicitudes.filter(s => s.estadoSolicitud === 'Aprobada').length,
            rechazadas: solicitudes.filter(s => s.estadoSolicitud === 'Rechazada').length,
            pendientes: solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length,
            totalMascotas: totalMascotas
          });
        } catch (error) {
          console.log('Error cargando mascotas');
        }
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const result = await uploadService.uploadImage(file);
      // El backend devuelve downloadUrl
      const fotoUrl = result.downloadUrl || result.rutaArchivo || result.url || result.image;
      
      setFormData(prev => ({
        ...prev,
        fotoPerfil: fotoUrl
      }));
      
      toast.success('Foto cargada ✅');
    } catch (error) {
      console.error('Error subiendo foto:', error);
      toast.error('Error al subir foto');
    } finally {
      setUploading(false);
    }
  };

  const handleGuardar = async () => {
    try {
      const dataToUpdate = {
        nombre: formData.nombre,
        telefono: formData.telefono,
        direccion: formData.direccion,
        fotoPerfil: formData.fotoPerfil
      };

      await authService.updateProfile(dataToUpdate);
      toast.success('Perfil actualizado ✅');
      setIsEditing(false);
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      toast.error('Error al actualizar perfil');
    }
  };

  const getFotoUrl = (foto) => {
    if (!foto) return 'https://placehold.co/150?text=Sin+Foto';
    // Si ya es una URL completa, devolverla tal cual
    if (foto.startsWith('http')) return foto;
    // Si es una ruta relativa, agregar el servidor
    if (foto.startsWith('/')) return `http://localhost:5000${foto}`;
    // Por defecto, agregamos /uploads
    return `http://localhost:5000/uploads/${foto}`;
  };

  const getEstadoBadge = (estado) => {
    const styles = {
      'Enviada': 'bg-yellow-100 text-yellow-700',
      'Revisando': 'bg-blue-100 text-blue-700',
      'Aprobada': 'bg-green-100 text-green-700',
      'Rechazada': 'bg-red-100 text-red-700',
      'Cancelada': 'bg-gray-100 text-gray-700'
    };
    return styles[estado] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className="text-xl text-gray-500">Cargando perfil...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">👤 Mi Perfil</h1>
          <p className="text-lg opacity-90">Gestiona tu información personal y ve tu historial</p>
        </div>

        {/* Sección de Perfil */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tarjeta de Información */}
          <div className="lg:col-span-1">
            <div className={`rounded-2xl shadow-lg p-8 sticky top-24 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
              <div className="text-center">
                {/* Foto de Perfil */}
                <div className="relative mb-6 inline-block">
                  <img
                    src={getFotoUrl(formData.fotoPerfil)}
                    alt={user?.nombre}
                    className="w-32 h-32 rounded-full object-cover border-4 border-[#ec7113]"
                  />
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-[#ec7113] text-white p-2 rounded-full cursor-pointer hover:bg-orange-600 transition">
                      📷
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFotoChange}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Nombre */}
                <h2 className={`text-2xl font-bold mb-1 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                  {formData.nombre}
                </h2>

                {/* Badge de Tipo Usuario */}
                <span className="inline-block px-3 py-1 bg-[#ec7113] text-white text-sm rounded-full font-bold mb-6">
                  {user?.tipoUsuario}
                </span>

                {/* Email */}
                <div className={`pt-4 mt-4 ${darkMode ? 'border-t border-gray-700' : 'border-t border-gray-200'}`}>
                  <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} text-sm mb-1`}>Email</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{user?.correo}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Columna de Contenido */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información Personal */}
            <div
              className={`rounded-2xl shadow-lg p-8 ${
                darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'
              }`}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                  📋 Información Personal
                </h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-[#ec7113] text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition font-bold"
                  >
                    ✏️ Editar
                  </button>
                ) : (
                  <div className="space-x-2">
                    <button
                      onClick={handleGuardar}
                      className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition font-bold"
                    >
                      ✅ Guardar
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        cargarDatos();
                      }}
                      className={`px-4 py-2 rounded-lg transition font-bold text-white ${
                        darkMode ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-400 hover:bg-gray-500'
                      }`}
                    >
                      ❌ Cancelar
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {/* Nombre */}
                <div>
                  <label className={`text-sm mb-1 block ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Nombre
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg font-bold ${
                      darkMode
                        ? 'bg-gray-800 border border-gray-700 text-white disabled:bg-gray-800 disabled:text-gray-400'
                        : 'border border-gray-300 text-[#221810] disabled:bg-gray-50 disabled:text-gray-600'
                    }`}
                  />
                </div>

                {/* Teléfono */}
                <div>
                  <label className={`text-sm mb-1 block ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Ej: +1234567890"
                    className={`w-full px-4 py-2 rounded-lg font-bold ${
                      darkMode
                        ? 'bg-gray-800 border border-gray-700 text-white disabled:bg-gray-800 disabled:text-gray-400'
                        : 'border border-gray-300 text-[#221810] disabled:bg-gray-50 disabled:text-gray-600'
                    }`}
                  />
                </div>

                {/* Dirección */}
                <div>
                  <label className={`text-sm mb-1 block ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Dirección/Ciudad
                  </label>
                  <input
                    type="text"
                    name="direccion"
                    value={typeof formData.direccion === 'string' ? formData.direccion : (formData.direccion?.ciudad || '')}
                    onChange={handleChange}
                    disabled={!isEditing}
                    placeholder="Ej: Calle 123, Ciudad"
                    className={`w-full px-4 py-2 rounded-lg font-bold ${
                      darkMode
                        ? 'bg-gray-800 border border-gray-700 text-white disabled:bg-gray-800 disabled:text-gray-400'
                        : 'border border-gray-300 text-[#221810] disabled:bg-gray-50 disabled:text-gray-600'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Estadísticas - Solo para Rescatista y Admin */}
            {(user?.tipoUsuario === 'Rescatista' || user?.tipoUsuario === 'Administrador') && (
              <div
                className={`rounded-2xl shadow-lg p-8 ${
                  darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'
                }`}
              >
                <h3 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                  📊 Estadísticas
                </h3>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div
                    className={`rounded-lg p-4 text-center border-2 ${
                      darkMode
                        ? 'bg-blue-950/50 border-blue-900 text-blue-100'
                        : 'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <p className="text-blue-400 text-sm font-semibold mb-1">Total</p>
                    <p className="text-3xl font-bold text-blue-300">{estadisticas.totalSolicitudes}</p>
                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Solicitudes</p>
                  </div>

                  <div
                    className={`rounded-lg p-4 text-center border-2 ${
                      darkMode
                        ? 'bg-green-950/50 border-green-900 text-green-100'
                        : 'bg-green-50 border-green-200'
                    }`}
                  >
                    <p className="text-green-400 text-sm font-semibold mb-1">Aprobadas</p>
                    <p className="text-3xl font-bold text-green-300">{estadisticas.aprobadas}</p>
                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>✅</p>
                  </div>

                  <div
                    className={`rounded-lg p-4 text-center border-2 ${
                      darkMode
                        ? 'bg-red-950/50 border-red-900 text-red-100'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <p className="text-red-400 text-sm font-semibold mb-1">Rechazadas</p>
                    <p className="text-3xl font-bold text-red-300">{estadisticas.rechazadas}</p>
                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>❌</p>
                  </div>

                  <div
                    className={`rounded-lg p-4 text-center border-2 ${
                      darkMode
                        ? 'bg-yellow-900/50 border-yellow-800 text-yellow-100'
                        : 'bg-yellow-50 border-yellow-200'
                    }`}
                  >
                    <p className="text-yellow-300 text-sm font-semibold mb-1">Pendientes</p>
                    <p className="text-3xl font-bold text-yellow-200">{estadisticas.pendientes}</p>
                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>⏳</p>
                  </div>
                </div>

                {user?.tipoUsuario === 'Rescatista' && (
                  <div
                    className={`mt-4 rounded-lg p-4 text-center border-2 ${
                      darkMode
                        ? 'bg-purple-950/50 border-purple-900 text-purple-100'
                        : 'bg-purple-50 border-purple-200'
                    }`}
                  >
                    <p className="text-purple-300 text-sm font-semibold mb-1">Mascotas Publicadas</p>
                    <p className="text-3xl font-bold text-purple-200">{estadisticas.totalMascotas}</p>
                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>🐾</p>
                  </div>
                )}
              </div>
            )}

            {/* Historial de Solicitudes */}
            <div
              className={`rounded-2xl shadow-lg p-8 ${
                darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'
              }`}
            >
              <h3 className={`text-xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                {user?.tipoUsuario === 'Adoptante' ? '📬 Mis Solicitudes' : '📬 Solicitudes Recibidas'}
              </h3>

              {misSolicitudes.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {misSolicitudes.map((sol) => (
                    <div
                      key={sol._id}
                      className={`rounded-lg p-4 transition ${
                        darkMode
                          ? 'border border-gray-700 hover:border-orange-500'
                          : 'border border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                            {sol.mascotaId?.nombre || 'Mascota'}
                          </p>
                          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {user?.tipoUsuario === 'Adoptante' 
                              ? `Rescatista: ${sol.rescatistaId?.nombre || 'Desconocido'}`
                              : `Adoptante: ${sol.adoptanteId?.nombre || 'Desconocido'}`
                            }
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getEstadoBadge(sol.estadoSolicitud)}`}>
                          {sol.estadoSolicitud}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {user?.tipoUsuario === 'Adoptante' 
                    ? 'No has enviado solicitudes aún'
                    : 'No hay solicitudes recibidas'
                  }
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Botón volver */}
        <button
          onClick={() => navigate('/dashboard')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${
            darkMode
              ? 'bg-gray-800 text-gray-200 hover:bg-gray-700'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          ← Volver al Dashboard
        </button>
      </div>
    </DashboardLayout>
  );
}
