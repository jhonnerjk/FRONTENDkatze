import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import mascotaService from '../services/mascotaService';
import Button from '../components/UI/Button';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function PetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [mascota, setMascota] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleAdoptClick = () => {
    if (!isAuthenticated) {
      toast.error('Inicia sesión para continuar con la adopción');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    navigate(`/mascotas/${id}/solicitar`);
  };

  const getImageUrl = (img) => {
    if (!img) return 'https://placehold.co/600x800?text=Sin+Foto';
    if (img.startsWith('http')) return img;
    return `http://localhost:5000/uploads/${img}`;
  };

  useEffect(() => {
    const fetchPet = async () => {
      try {
        setLoading(true);
        // Agregar timestamp para forzar actualización desde el servidor
        const data = await mascotaService.getById(id);
        setMascota(data);
      } catch (error) {
        console.error(error);
        toast.error('No se pudo cargar la información de la mascota');
      } finally {
        setLoading(false);
      }
    };
    fetchPet();
  }, [id, location]);

  if (loading) return (
    <MainLayout>
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ec7113]"></div>
      </div>
    </MainLayout>
  );

  if (!mascota) return (
    <MainLayout>
      <div className="text-center py-20">
        <h2 className={`text-2xl font-bold ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Mascota no encontrada 😕</h2>
        <Link to="/mascotas" className="text-[#ec7113] hover:underline mt-4 block">Volver al listado</Link>
      </div>
    </MainLayout>
  );

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <Link to="/mascotas" className={`mb-6 inline-block font-bold ${darkMode ? 'text-gray-400 hover:text-[#ec7113]' : 'text-gray-500 hover:text-[#ec7113]'}`}>
          ← Volver a mascotas
        </Link>

        <div className={`rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 backdrop-blur-xl border ${
          darkMode 
            ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
            : 'bg-white/90 border-white/20 shadow-gray-900/10'
        }`}>
          {/* Galería de Imágenes (Simple por ahora) */}
          <div className={`h-96 lg:h-full relative ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <img 
              src={getImageUrl(mascota.urlsImagenes?.[0])} 
              alt={mascota.nombre}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/600x800?text=Imagen+No+Disponible'; }}
            />
          </div>

          {/* Información */}
          <div className="p-8 lg:p-12 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-orange-100 text-[#ec7113] px-3 py-1 rounded-full text-sm font-bold uppercase">
                {mascota.tipoAnimal}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-bold text-white ${mascota.estadoAdopcion === 'Adoptado' ? 'bg-red-500' : 'bg-green-500'}`}>
                {mascota.estadoAdopcion || 'Disponible'}
              </span>
            </div>

            <h1 className={`text-5xl font-extrabold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascota.nombre}</h1>
            
            <div className={`grid grid-cols-2 gap-4 mb-8 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-xs uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Edad</p>
                <p className={`font-bold text-lg ${darkMode ? 'text-white' : ''}`}>{mascota.edad} {mascota.unidadEdad || 'años'}</p>
              </div>
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-xs uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Género</p>
                <p className={`font-bold text-lg ${darkMode ? 'text-white' : ''}`}>{mascota.genero || 'Desconocido'}</p>
              </div>
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-xs uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Raza</p>
                <p className={`font-bold text-lg ${darkMode ? 'text-white' : ''}`}>{mascota.raza || 'Mestizo'}</p>
              </div>
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-xs uppercase font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Tamaño</p>
                <p className={`font-bold text-lg ${darkMode ? 'text-white' : ''}`}>{mascota.tamano || 'No especificado'}</p>
              </div>
              <div className={`p-4 rounded-xl col-span-2 flex items-start gap-4 border-2 transition-all duration-300 ${
                darkMode
                  ? 'bg-gradient-to-r from-gray-800 to-gray-900 border-orange-500/60 hover:border-orange-500 hover:shadow-lg hover:shadow-orange-500/20'
                  : 'bg-gradient-to-r from-orange-50 to-white border-orange-300 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-400/20'
              }`}>
                <span className="text-4xl p-3 rounded-lg flex-shrink-0 bg-orange-100 text-orange-600">📍</span>
                <div className="flex-1">
                  <p className={`text-xs uppercase font-bold mb-2 tracking-wider ${
                    darkMode ? 'text-orange-400' : 'text-orange-600'
                  }`}>Ubicación</p>
                  <p className={`font-bold text-xl break-words leading-relaxed ${
                    darkMode ? 'text-white' : 'text-gray-800'
                  }`}>
                    {mascota.ubicacion || 'No especificada'}
                  </p>
                  <p className={`text-xs mt-2 ${
                    darkMode ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    Dónde encontrar a {mascota.nombre}
                  </p>
                </div>
              </div>
            </div>

            <h3 className={`text-xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Sobre {mascota.nombre}</h3>
            <p className={`leading-relaxed mb-8 text-lg ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {mascota.historia || mascota.descripcion || 'Sin información disponible'}
            </p>

            <div className="mt-auto">
              <Button onClick={handleAdoptClick} className="w-full text-lg py-4 shadow-xl shadow-orange-100">
                ¡Quiero Adoptar a {mascota.nombre}! 🐾
              </Button>
              <p className={`text-center text-xs mt-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                Al hacer clic, enviarás una solicitud al rescatista responsable.
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}