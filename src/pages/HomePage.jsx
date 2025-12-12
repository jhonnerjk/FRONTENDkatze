import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { useTheme } from '../context/ThemeContext';
import PetCard from '../components/Mascotas/PetCard';
import mascotaService from '../services/mascotaService';

// Componente simple para las tarjetas de pasos - Mejorado
const StepCard = ({ number, title, desc, darkMode }) => (
  <div className={`group p-8 rounded-2xl shadow-lg border hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 ${
    darkMode 
      ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 hover:border-orange-500/50' 
      : 'bg-gradient-to-br from-white to-gray-50 border-gray-200 hover:border-orange-300'
  }`}>
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-2xl mb-5 transition-all duration-300 group-hover:scale-110 ${
      darkMode
        ? 'bg-gradient-to-br from-orange-600 to-orange-700 text-white shadow-lg shadow-orange-900/50'
        : 'bg-gradient-to-br from-orange-400 to-orange-500 text-white shadow-lg shadow-orange-200'
    }`}>
      {number}
    </div>
    <h3 className={`font-bold text-xl mb-3 ${
      darkMode ? 'text-white' : 'text-[#221810]'
    }`}>{title}</h3>
    <p className={`leading-relaxed ${
      darkMode ? 'text-gray-300' : 'text-gray-600'
    }`}>{desc}</p>
  </div>
);

export default function HomePage() {
  const { darkMode } = useTheme();
  const location = useLocation();
  const [mascotas, setMascotas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMascotas = async () => {
      try {
        const data = await mascotaService.obtenerMascotas();
        const mascotas = Array.isArray(data) ? data : (data.mascotas || []);
        const recientes = mascotas
          .sort((a, b) => new Date(b.updatedAt || b.createdAt || b.fechaCreacion) - new Date(a.updatedAt || a.createdAt || a.fechaCreacion))
          .slice(0, 4);
        setMascotas(recientes);
      } catch (error) {
        console.error('Error fetching mascotas:', error);
        setMascotas([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMascotas();
    // Refrescar cuando se vuelve a Home
  }, [location]);
  
  return (
    <MainLayout>
      {/* HERO SECTION */}
      <section className={`relative overflow-hidden ${
        darkMode ? 'bg-gray-900' : 'bg-white'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 flex flex-col lg:flex-row items-center">
          
          <div className="lg:w-1/2 lg:pr-12 text-center lg:text-left z-10">
            <div className={`inline-block px-4 py-1.5 font-bold text-sm rounded-full mb-6 ${
              darkMode
                ? 'bg-orange-900/50 text-orange-300'
                : 'bg-orange-50 text-[#ec7113]'
            }`}>
              🚀 La forma más fácil de adoptar
            </div>
            <h1 className={`text-5xl lg:text-7xl font-display font-extrabold leading-tight mb-6 ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>
              Encuentra a tu <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                mejor amigo.
              </span>
            </h1>
            <p className={`text-lg mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed ${
              darkMode ? 'text-gray-300' : 'text-gray-500'
            }`}>
              Conectamos mascotas rescatadas con hogares amorosos. Únete a nuestra comunidad y cambia una vida hoy mismo.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                to="/mascotas"
                className={`text-center px-8 py-4 text-lg font-bold rounded-xl transition-all duration-300 shadow-lg transform hover:-translate-y-0.5 border-2 ${
                  darkMode
                    ? 'bg-orange-500 text-white border-orange-400 hover:bg-orange-400 hover:shadow-orange-500/40'
                    : 'bg-[#ec7113] text-white border-[#ec7113] hover:bg-orange-600 hover:shadow-orange-200'
                }`}
              >
                Ver Mascotas 🐾
              </Link>
            </div>
          </div>

          <div className="lg:w-1/2 mt-16 lg:mt-0 relative">
            {/* Círculo decorativo */}
            <div className="absolute -top-10 -right-10 w-[450px] h-[450px] bg-gradient-to-bl from-orange-200 via-orange-100 to-transparent rounded-full filter blur-3xl opacity-40 -z-10"></div>
            <div className="absolute -bottom-10 -left-10 w-[350px] h-[350px] bg-gradient-to-tr from-purple-200 via-pink-100 to-transparent rounded-full filter blur-3xl opacity-30 -z-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1574158622682-e40e69881006?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Gato rescatado feliz" 
              className="rounded-3xl shadow-2xl transform hover:scale-105 transition-all duration-500 border-4 border-white/20"
            />
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section className={`py-24 ${
        darkMode ? 'bg-gray-800' : 'bg-background'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className={`text-3xl font-extrabold mb-4 ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>¿Cómo funciona Katze?</h2>
            <p className={darkMode ? 'text-gray-300' : 'text-gray-500'}>
              Tu camino hacia una adopción feliz en 3 pasos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            <StepCard 
              number="1" 
              title="Explora" 
              desc="Navega por cientos de perfiles de mascotas verificadas esperando un hogar."
              darkMode={darkMode}
            />
            <StepCard 
              number="2" 
              title="Solicita" 
              desc="Envía una solicitud de adopción directamente al rescatista con un solo clic."
              darkMode={darkMode}
            />
            <StepCard 
              number="3" 
              title="Adopta" 
              desc="Coordina la visita, finaliza el proceso y lleva a tu nuevo amigo a casa."
              darkMode={darkMode}
            />
          </div>
        </div>
      </section>

      {/* MASCOTAS DESTACADAS (Placeholder) */}
      <section className={`py-24 ${
        darkMode ? 'bg-gray-900' : 'bg-white'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className={`text-3xl font-extrabold ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>Recién llegados</h2>
              <p className={`mt-2 ${
                darkMode ? 'text-gray-300' : 'text-gray-500'
              }`}>Mascotas que acaban de unirse a Katze.</p>
            </div>
            <Link to="/mascotas" className={`font-bold hover:underline ${
              darkMode ? 'text-orange-300' : 'text-[#ec7113]'
            }`}>
              Ver todos →
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {loading ? (
              <div className={`col-span-full text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Cargando mascotas...
              </div>
            ) : mascotas.length > 0 ? (
              mascotas.map((mascota) => (
                <PetCard key={mascota._id} mascota={mascota} />
              ))
            ) : (
              <div className={`col-span-full text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                No hay mascotas disponibles
              </div>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}