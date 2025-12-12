import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import DashboardLayout from '../components/Layout/DashboardLayout';
import solicitudService from '../services/solicitudService';

export default function DashboardAdoptante() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const [misSolicitudes, setMisSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarMisSolicitudes();
  }, []);

  const cargarMisSolicitudes = async () => {
    try {
      const data = await solicitudService.getMisSolicitudes();
      setMisSolicitudes(data);
    } catch (error) {
      console.error('Error al cargar solicitudes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoBadge = (estado) => {
    const styles = {
      Enviada: darkMode ? 'bg-yellow-950/50 text-yellow-300' : 'bg-yellow-100 text-yellow-800',
      Revisando: darkMode ? 'bg-blue-950/50 text-blue-300' : 'bg-blue-100 text-blue-800',
      Aprobada: darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-800',
      Rechazada: darkMode ? 'bg-red-950/50 text-red-300' : 'bg-red-100 text-red-800',
      Cancelada: darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-800'
    };
    return styles[estado] || (darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-800');
  };

  return (
    <DashboardLayout>
      {/* Hero Section con mensaje emotivo */}
      <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">
            Mi Panel 🐾
          </h1>
          <p className="text-lg opacity-90">
            Cada adopción es un nuevo comienzo. Gracias por darle una segunda oportunidad a un amigo peludo.
          </p>
        </div>
        <div className="absolute right-8 bottom-0 text-9xl opacity-20">
          🐱
        </div>
      </div>

      {/* Mensaje motivacional */}
      <div className={`rounded-xl shadow-sm border p-6 mb-8 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-start gap-4">
          <div className="text-5xl">💝</div>
          <div>
            <h3 className={`font-bold text-lg mb-2 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
              Tu amor hace la diferencia
            </h3>
            <p className={`leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Miles de gatitos y perritos esperan un hogar lleno de amor como el tuyo. 
              Cada solicitud de adopción es un paso hacia cambiar una vida. 
              ¡Gracias por ser parte de nuestra comunidad!
            </p>
          </div>
        </div>
      </div>

      {/* Mis Solicitudes */}
      <div className={`rounded-xl shadow-sm border p-6 ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">📋</span>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Mis Solicitudes de Adopción</h2>
        </div>

        {loading ? (
          <div className={`text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Cargando solicitudes...
          </div>
        ) : misSolicitudes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🐾</div>
            <p className={`text-lg mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Aún no has enviado solicitudes de adopción
            </p>
            <a 
              href="/mascotas" 
              className="inline-block bg-[#ec7113] text-white px-6 py-3 rounded-full font-bold hover:bg-orange-600 transition"
            >
              Ver Mascotas Disponibles
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {misSolicitudes.map((solicitud) => (
              <div 
                key={solicitud._id}
                className={`rounded-lg p-5 transition ${darkMode ? 'border border-gray-700 hover:border-orange-500 bg-gray-800' : 'border border-gray-200 hover:border-[#ec7113]'}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className={`font-bold text-lg mb-1 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                      {solicitud.mascota?.nombre || 'Mascota'}
                    </h3>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Enviada el {new Date(solicitud.createdAt).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${getEstadoBadge(solicitud.estado)}`}>
                    {solicitud.estado}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tipo de vivienda:</span>
                    <p className={`font-semibold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{solicitud.tipoVivienda}</p>
                  </div>
                  <div>
                    <span className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Personas en el hogar:</span>
                    <p className={`font-semibold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{solicitud.personasHogar}</p>
                  </div>
                </div>

                {solicitud.estado === 'Aprobada' && (
                  <div className={`mt-4 rounded-lg p-4 ${darkMode ? 'bg-green-950/30 border border-green-900' : 'bg-green-50 border border-green-200'}`}>
                    <p className={`font-semibold flex items-center gap-2 ${darkMode ? 'text-green-300' : 'text-green-800'}`}>
                      <span>🎉</span>
                      ¡Felicidades! Tu solicitud fue aprobada. El rescatista se pondrá en contacto contigo pronto.
                    </p>
                  </div>
                )}

                {solicitud.estado === 'Rechazada' && solicitud.motivoRechazo && (
                  <div className={`mt-4 rounded-lg p-4 ${darkMode ? 'bg-red-950/30 border border-red-900' : 'bg-red-50 border border-red-200'}`}>
                    <p className={`text-sm ${darkMode ? 'text-red-300' : 'text-red-800'}`}>
                      <strong>Motivo:</strong> {solicitud.motivoRechazo}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
