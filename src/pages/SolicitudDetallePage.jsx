import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useTheme } from '../context/ThemeContext';
import solicitudService from '../services/solicitudService';
import toast from 'react-hot-toast';

export default function SolicitudDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarSolicitud = async () => {
      try {
        // Obtener solicitudes recibidas
        const dataSol = await solicitudService.getRecibidas();
        const sol = dataSol.find(s => s._id === id);
        
        if (!sol) {
          toast.error('Solicitud no encontrada');
          navigate('/dashboard-rescatista');
          return;
        }
        
        setSolicitud(sol);
      } catch (err) {
        console.error('Error cargando solicitud:', err);
        toast.error('Error al cargar la solicitud');
      } finally {
        setLoading(false);
      }
    };
    
    cargarSolicitud();
  }, [id, navigate]);

  const parsePreguntasAdicionales = (preguntasJSON) => {
    try {
      if (!preguntasJSON) return {};
      return typeof preguntasJSON === 'string' ? JSON.parse(preguntasJSON) : preguntasJSON;
    } catch (error) {
      return {};
    }
  };

  const handleEstado = async (nuevoEstado) => {
    const confirmMessage = nuevoEstado === 'Aprobada' 
      ? '¿Deseas ACEPTAR esta solicitud de adopción?' 
      : '¿Deseas RECHAZAR esta solicitud de adopción?';
    
    if (window.confirm(confirmMessage)) {
      try {
        await solicitudService.actualizarEstado(id, nuevoEstado);
        toast.success(`Solicitud ${nuevoEstado === 'Aprobada' ? 'Aprobada ✅' : 'Rechazada ❌'}`);
        setTimeout(() => navigate('/dashboard-rescatista'), 1500);
      } catch (error) {
        console.error('Error al actualizar solicitud:', error);
        toast.error('Error al actualizar la solicitud');
      }
    }
  };

  // Normaliza la URL de imagen para manejar rutas relativas del backend
  const getImageUrl = (img) => {
    if (!img) return 'https://placehold.co/400x300?text=Sin+Foto';
    if (img.startsWith('http')) return img;
    if (img.startsWith('/')) return `http://localhost:5000${img}`;
    return `http://localhost:5000/uploads/${img}`;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cargando solicitud...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!solicitud) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Solicitud no encontrada</div>
        </div>
      </DashboardLayout>
    );
  }

  const preguntas = parsePreguntasAdicionales(solicitud.preguntasAdicionales);
  const adoptante = solicitud.adoptanteId;
  const mascota = solicitud.mascotaId;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 mb-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                📋 Solicitud de Adopción
              </h1>
              <p className="text-lg opacity-90">
                Revisa los detalles y requisitos del adoptante
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-bold ${
              solicitud.estadoSolicitud === 'Enviada' ? 'bg-yellow-400 text-yellow-900' :
              solicitud.estadoSolicitud === 'Revisando' ? 'bg-blue-400 text-blue-900' :
              solicitud.estadoSolicitud === 'Aprobada' ? 'bg-green-400 text-green-900' :
              'bg-red-400 text-red-900'
            }`}>
              {solicitud.estadoSolicitud}
            </span>
          </div>
        </div>

        {/* Contenido Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna Izquierda - Información de Mascota */}
          <div className="lg:col-span-1">
            <div className={`rounded-3xl shadow-2xl p-6 sticky top-24 backdrop-blur-xl border ${
              darkMode 
                ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
                : 'bg-white/90 border-white/20 shadow-gray-900/10'
            }`}>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>🐾 Mascota</h2>
              
              {mascota?.urlsImagenes?.[0] && (
                <img
                  src={getImageUrl(mascota.urlsImagenes[0])}
                  alt={mascota.nombre}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                  onError={(e) => { e.target.src = 'https://placehold.co/400x300?text=Sin+Foto'; }}
                />
              )}
              
              <div className="space-y-3">
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Nombre</p>
                  <p className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascota?.nombre}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Edad</p>
                    <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascota?.edad} {mascota?.edadUnidad === 'años' ? 'años' : 'meses'}</p>
                  </div>
                  <div>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tamaño</p>
                    <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascota?.tamaño}</p>
                  </div>
                </div>
                
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Raza</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascota?.raza}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Columna Derecha - Información del Adoptante y Requisitos */}
          <div className="lg:col-span-2 space-y-6">
            {/* Información del Adoptante */}
            <div className={`rounded-3xl shadow-2xl p-6 backdrop-blur-xl border ${
              darkMode 
                ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
                : 'bg-white/90 border-white/20 shadow-gray-900/10'
            }`}>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>👤 Información del Adoptante</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Nombre</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{adoptante?.nombre}</p>
                </div>
                
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Email</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{adoptante?.correo}</p>
                </div>
                
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Teléfono</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{adoptante?.telefono || 'No proporcionado'}</p>
                </div>
                
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tipo de Usuario</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{adoptante?.tipoUsuario}</p>
                </div>
              </div>
            </div>

            {/* Requisitos y Preguntas Adicionales */}
            <div className={`rounded-3xl shadow-2xl p-6 backdrop-blur-xl border ${
              darkMode 
                ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
                : 'bg-white/90 border-white/20 shadow-gray-900/10'
            }`}>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>📝 Requisitos Proporcionados</h2>
              
              {Object.keys(preguntas).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(preguntas).map(([key, value]) => (
                    <div key={key} className="border-l-4 border-[#ec7113] pl-4">
                      <p className={`text-sm font-semibold mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {formatearEtiqueta(key)}
                      </p>
                      <p className={`font-medium ${darkMode ? 'text-gray-200' : 'text-[#221810]'}`}>
                        {typeof value === 'boolean' ? (value ? '✅ Sí' : '❌ No') : value || 'No especificado'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={darkMode ? 'text-gray-400' : 'text-gray-500'}>No hay información adicional proporcionada</p>
              )}
            </div>

            {/* Acciones - Solo si está en estado "Enviada" */}
            {solicitud.estadoSolicitud === 'Enviada' && (
              <div className={`rounded-3xl p-6 border-2 backdrop-blur-xl shadow-2xl ${
                darkMode 
                  ? 'bg-gradient-to-r from-orange-900/40 to-yellow-900/40 border-orange-700/50' 
                  : 'bg-gradient-to-r from-orange-50/90 to-yellow-50/90 border-orange-200/50'
              }`}>
                <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>✅ Tomar Decisión</h3>
                <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  Después de revisar los requisitos del adoptante, ¿es apto para adoptar a {mascota?.nombre}?
                </p>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEstado('Aprobada')}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-3 rounded-lg hover:shadow-lg hover:shadow-green-200 transition-all transform hover:-translate-y-0.5"
                  >
                    ✅ ACEPTAR SOLICITUD
                  </button>
                  
                  <button
                    onClick={() => handleEstado('Rechazada')}
                    className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold py-3 rounded-lg hover:shadow-lg hover:shadow-red-200 transition-all transform hover:-translate-y-0.5"
                  >
                    ❌ RECHAZAR SOLICITUD
                  </button>
                </div>
              </div>
            )}

            {/* Botón Volver */}
            <button
              onClick={() => navigate('/dashboard-rescatista')}
              className={`w-full font-bold py-3 rounded-lg transition-colors ${
                darkMode 
                  ? 'bg-gray-800 text-white hover:bg-gray-700' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              ← Volver a Solicitudes
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Helper para formatear las etiquetas de preguntas
function formatearEtiqueta(key) {
  const translations = {
    nombreCompleto: 'Nombre Completo',
    ci: 'Cédula de Identidad',
    telefono: 'Teléfono',
    email: 'Email',
    direccion: 'Dirección',
    tipoVivienda: 'Tipo de Vivienda',
    tieneYardaAmplia: 'Tiene Yarda Amplia',
    ocupacion: 'Ocupación',
    tiempoDisponible: 'Tiempo Disponible al Día',
    experienciaAnimales: 'Experiencia con Animales',
    motivosAdopcion: 'Motivos de Adopción',
    otrosAnimales: 'Otros Animales en Casa',
    descriptionOtrosAnimales: 'Descripción de Otros Animales',
    aceptaVisitas: 'Acepta Visitas de Seguimiento',
    notas: 'Notas Adicionales'
  };
  
  return translations[key] || key.replace(/([A-Z])/g, ' $1').trim();
}
