import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import PetCard from '../components/Mascotas/PetCard';
import mascotaService from '../services/mascotaService';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

export default function MascotasPage() {
  const { darkMode } = useTheme();
  const location = useLocation();
  const [mascotas, setMascotas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMascotas = async () => {
      try {
        setLoading(true);
        const data = await mascotaService.getAll();
        // El servicio ahora siempre devuelve un array
        setMascotas(Array.isArray(data) ? data : data?.mascotas || []);
      } catch (error) {
        console.error(error);
        toast.error('Error al cargar las mascotas');
      } finally {
        setLoading(false);
      }
    };

    fetchMascotas();
    // Recargar cuando el usuario vuelve a esta página
  }, [location]);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className={`text-4xl font-extrabold mb-4 ${
            darkMode ? 'text-white' : 'text-[#221810]'
          }`}>
            Amigos esperando un hogar 🏡
          </h1>
          <p className={`text-lg ${
            darkMode ? 'text-gray-300' : 'text-gray-500'
          }`}>
            Explora nuestros perfiles y encuentra a tu compañero perfecto.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ec7113]"></div>
          </div>
        ) : mascotas.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {mascotas.map((pet) => (
              <PetCard key={pet._id} mascota={pet} />
            ))}
          </div>
        ) : (
          <div className={`text-center py-20 rounded-3xl shadow-sm border ${
            darkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'
          }`}>
            <p className={`text-2xl font-bold ${
              darkMode ? 'text-gray-200' : 'text-gray-400'
            }`}>No hay mascotas disponibles por ahora 😿</p>
            <p className={darkMode ? 'text-gray-400 mt-2' : 'text-gray-500 mt-2'}>¡Vuelve pronto para ver nuevos rescates!</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
}