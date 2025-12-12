import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import Button from '../components/UI/Button';
import solicitudService from '../services/solicitudService';
import mascotaService from '../services/mascotaService';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function DashboardRescatista() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.tipoUsuario || 'Adoptante';
  const [solicitudes, setSolicitudes] = useState([]);
  const [misMascotas, setMisMascotas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar TODO al iniciar y cuando se vuelve a esta página
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // 1. Cargar Solicitudes
        const dataSol = await solicitudService.getRecibidas();
        setSolicitudes(Array.isArray(dataSol) ? dataSol : dataSol?.solicitudes || []);

        // 2. Cargar Mis Mascotas - pasar el userId para filtrar
        const dataPets = await mascotaService.getMyPets(user?._id);
        // El servicio ahora siempre devuelve un array
        setMisMascotas(Array.isArray(dataPets) ? dataPets : dataPets?.mascotas || []);
        
      } catch (error) {
        console.error(error);
        toast.error('Error cargando el dashboard');
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
    // Recargar cuando vuelve a esta página o cuando cambia el usuario
  }, [location, user?._id]);

  // Manejar Eliminar Mascota
  const handleDeleteMascota = async (id) => {
    if(!window.confirm("¿Estás seguro de eliminar esta mascota? Esta acción no se puede deshacer.")) return;

    try {
      const response = await mascotaService.delete(id);
      console.log('Delete response:', response);
      toast.success("¡Mascota eliminada exitosamente! 🗑️");
      // Actualizar lista visualmente
      setMisMascotas(prev => prev.filter(m => m._id !== id));
    } catch (error) {
      console.error('Error al eliminar:', error);
      toast.error(error.response?.data?.mensaje || "Error al eliminar mascota. Intenta de nuevo.");
    }
  };

  // Helper para arreglar la URL de la imagen
  const getImageUrl = (img) => {
    if (!img) return 'https://placehold.co/100?text=Sin+Foto';
    if (img.startsWith('http')) return img;
    // Si no tiene http, le pegamos la url del backend
    return `http://localhost:5000/uploads/${img}`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-10">
            {/* ENCABEZADO Y BOTÓN DE CREAR */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
              <div>
                <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Panel Rescatista 🏥</h1>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Gestiona adopciones y tu inventario de mascotas.</p>
              </div>
              {role === 'Rescatista' && (
                <Button to="/crear-mascota" variant="primary" className="shadow-xl shadow-orange-100">
                  + Publicar Nueva Mascota
                </Button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-20">Cargando datos...</div>
            ) : (
              <div className="space-y-12">
                {/* RESUMEN DE SOLICITUDES */}
                <section className={`rounded-2xl p-8 border-2 ${darkMode ? 'bg-gradient-to-r from-[#8a4100] to-[#5a2e0f] border-orange-900' : 'bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className={`text-2xl font-bold mb-2 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                        📬 Solicitudes Recibidas
                        {solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length > 0 && (
                          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                            {solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length} nuevas
                          </span>
                        )}
                      </h2>
                      <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Gestiona las solicitudes de adopción de tus mascotas
                      </p>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                        <div className={`rounded-lg p-3 text-center ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                          <p className="text-2xl font-bold text-yellow-600">{solicitudes.filter(s => s.estadoSolicitud === 'Enviada').length}</p>
                          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Enviadas</p>
                        </div>
                        <div className={`rounded-lg p-3 text-center ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                          <p className="text-2xl font-bold text-blue-600">{solicitudes.filter(s => s.estadoSolicitud === 'Revisando').length}</p>
                          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Revisando</p>
                        </div>
                        <div className={`rounded-lg p-3 text-center ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                          <p className="text-2xl font-bold text-green-600">{solicitudes.filter(s => s.estadoSolicitud === 'Aprobada').length}</p>
                          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Aprobadas</p>
                        </div>
                        <div className={`rounded-lg p-3 text-center ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                          <p className="text-2xl font-bold text-red-600">{solicitudes.filter(s => s.estadoSolicitud === 'Rechazada').length}</p>
                          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rechazadas</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => navigate('/solicitudes')}
                    className="mt-6 w-full bg-gradient-to-r from-[#ec7113] to-orange-500 text-white font-bold py-4 rounded-lg hover:shadow-lg hover:shadow-orange-200 transition-all transform hover:-translate-y-0.5"
                  >
                    Ver Todas las Solicitudes →
                  </button>
                </section>

                {/* SECCIÓN 2: MIS MASCOTAS (INVENTARIO) */}
                <section id="mismascotas" className={`rounded-2xl shadow-lg p-6 md:p-8 border ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-100'}`}>
                  <h2 className={`text-xl font-bold mb-6 border-b pb-4 ${darkMode ? 'text-white border-gray-700' : 'text-[#221810] border-gray-200'}`}>🐶 Mis Publicaciones</h2>

                  {misMascotas.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {misMascotas.map(mascota => (
                        <div key={mascota._id} className={`rounded-xl p-4 flex gap-4 transition-shadow ${darkMode ? 'border border-gray-700 bg-gray-800 hover:border-orange-500' : 'border border-gray-100 hover:shadow-md'}`}>
                          {/* --- IMAGEN CON RUTA CORREGIDA --- */}
                          <img 
                            src={getImageUrl(mascota.urlsImagenes?.[0])}
                            alt={mascota.nombre} 
                            className={`w-20 h-20 rounded-lg object-cover border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'}`}
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/100?text=Error'; }}
                          />
                          
                          <div className="flex-1">
                            <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascota.nombre}</h3>
                            <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{mascota.estado}</p>
                            
                            <div className="flex gap-3 text-sm">
                              {/* --- BOTÓN EDITAR CONECTADO --- */}
                              <Link 
                                to={`/editar-mascota/${mascota._id}`} 
                                className="text-[#ec7113] hover:underline font-medium"
                              >
                                Editar
                              </Link>
                              
                              {/* Botón Eliminar */}
                              <button 
                                onClick={() => handleDeleteMascota(mascota._id)}
                                className={`font-medium ${darkMode ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'}`}
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <p className={`mb-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>No has publicado mascotas aún.</p>
                      <Button to="/crear-mascota" variant="outline">Comenzar a publicar</Button>
                    </div>
                  )}
                </section>

              </div>
            )}
      </div>
    </DashboardLayout>
  );
}