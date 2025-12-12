import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export default function PetCard({ mascota }) {
  const { darkMode } = useTheme();
  
  // --- CORRECCIÓN DE IMAGEN ---
  const getImageUrl = (img) => {
    if (!img) return 'https://placehold.co/400x300?text=Sin+Imagen';
    // Si ya tiene http (es de Cloudinary o ya la guardamos bien), la dejamos así
    if (img.startsWith('http')) return img;
    // Si es solo el nombre del archivo, le pegamos la url del backend
    return `http://localhost:5000/uploads/${img}`;
  };

  const imagen = getImageUrl(mascota.urlsImagenes?.[0]);
  // -----------------------------

  return (
    <div className={`rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group border ${
      darkMode
        ? 'bg-gray-800 border-gray-700'
        : 'bg-white border-gray-100'
    }`}>
      <div className="relative h-64 overflow-hidden">
        <img 
          src={imagen}
          alt={mascota.nombre} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = 'https://via.placeholder.com/400x300?text=Error+Carga'; }}
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
          <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider">
            {mascota.tipoAnimal}
          </span>
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-secondary'}`}>{mascota.nombre}</h3>
          <span className={`text-sm font-semibold px-2 py-1 rounded-lg ${
            darkMode
              ? 'text-gray-300 bg-gray-700'
              : 'text-gray-500 bg-gray-100'
          }`}>
            {mascota.edad} años
          </span>
        </div>
        
        <p className={`text-sm mb-4 line-clamp-2 ${
          darkMode ? 'text-gray-400' : 'text-gray-500'
        }`}>
          {mascota.descripcion}
        </p>
        
        <div className={`mb-4 p-4 rounded-xl flex items-start gap-3 border-2 transition-all duration-300 group/location ${
          darkMode
            ? 'bg-gradient-to-r from-gray-900 to-gray-800 border-orange-500/60 hover:border-orange-500 hover:shadow-lg hover:shadow-orange-500/20'
            : 'bg-gradient-to-r from-orange-50 to-white border-orange-300 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-400/20'
        }`}>
          <div className={`flex-shrink-0 text-2xl p-2 rounded-lg ${
            darkMode ? 'bg-gray-800' : 'bg-orange-100'
          }`}>
            📍
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${
              darkMode ? 'text-orange-400' : 'text-orange-600'
            }`}>Ubicación</p>
            <p className={`font-bold text-sm break-words group-hover/location:text-orange-500 transition-colors ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>
              {mascota.ubicacion || 'No especificada'}
            </p>
          </div>
        </div>
        
        <div className={`flex items-center text-xs mb-4 gap-2 ${
          darkMode ? 'text-gray-500' : 'text-gray-400'
        }`}>
          <span>🔸 {mascota.genero || 'Desconocido'}</span>
          <span>•</span>
          <span>📏 {mascota.tamano || 'Desconocido'}</span>
        </div>

        <Link 
          to={`/mascotas/${mascota._id}`} 
          className={`block w-full text-center font-bold py-2 rounded-xl transition-colors border-2 ${
            darkMode
              ? 'bg-gray-800 border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white'
              : 'bg-white border-primary text-primary hover:bg-primary hover:text-white'
          }`}
        >
          Ver Detalles
        </Link>
      </div>
    </div>
  );
}