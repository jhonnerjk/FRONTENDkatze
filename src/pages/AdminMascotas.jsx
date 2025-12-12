import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminMascotas() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [mascotas, setMascotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.tipoUsuario !== 'Administrador') {
      navigate('/login');
      return;
    }
    cargarMascotas();
    // Recargar cuando vuelve a esta página
  }, [isAuthenticated, user?.tipoUsuario, navigate, location]);

  const getImageUrl = (img) => {
    if (!img) return 'https://placehold.co/200?text=Sin+Foto';
    if (img.startsWith('http')) return img;
    if (img.startsWith('/')) return `http://localhost:5000${img}`;
    return `http://localhost:5000/uploads/${img}`;
  };

  const cargarMascotas = async () => {
    try {
      setLoading(true);
      const res = await api.get('/mascotas');
      const data = res.data;
      // El backend devuelve { mascotas: [...], total: ..., etc }
      const list = Array.isArray(data) ? data : data?.mascotas || [];
      setMascotas(list);
    } catch (error) {
      console.error('Error cargando mascotas:', error);
      toast.error('Error cargando mascotas');
    } finally {
      setLoading(false);
    }
  };

  const eliminarMascota = async (mascotaId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta mascota?')) return;
    
    try {
      await api.delete(`/mascotas/${mascotaId}`);
      setMascotas(mascotas.filter(m => m._id !== mascotaId));
      setMascotaSeleccionada(null);
      toast.success('Mascota eliminada ✅');
    } catch (error) {
      console.error('Error eliminando mascota:', error);
      toast.error('Error eliminando mascota');
    }
  };

  const cambiarEstado = async (mascotaId, nuevoEstado) => {
    try {
      await api.put(`/mascotas/${mascotaId}`, { estadoAdopcion: nuevoEstado });
      setMascotas(mascotas.map(m => 
        m._id === mascotaId ? { ...m, estadoAdopcion: nuevoEstado } : m
      ));
      toast.success(`Estado cambiado a ${nuevoEstado} ✅`);
    } catch (error) {
      console.error('Error cambiando estado:', error);
      toast.error('Error cambiando estado');
    }
  };

  const mascotasFiltradas = mascotas.filter(m => {
    const coincideBusqueda = m.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
                             m.raza?.toLowerCase().includes(busqueda.toLowerCase());
    const coincideFiltro = filtroEstado === 'Todos' || m.estadoAdopcion === filtroEstado;
    return coincideBusqueda && coincideFiltro;
  });

  const getEstadoColor = (estado) => {
    switch(estado) {
      case 'Disponible': return darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-700';
      case 'Pendiente': return darkMode ? 'bg-yellow-950/50 text-yellow-300' : 'bg-yellow-100 text-yellow-700';
      case 'Adoptado': return darkMode ? 'bg-blue-950/50 text-blue-300' : 'bg-blue-100 text-blue-700';
      default: return darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cargando mascotas...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">🐾 Gestión de Mascotas</h1>
          <p className="text-lg opacity-90">Total: {mascotas.length} mascotas en plataforma</p>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{mascotas.filter(m => m.estadoAdopcion === 'Disponible').length}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Disponibles</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>{mascotas.filter(m => m.estadoAdopcion === 'Pendiente').length}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>En proceso</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>{mascotas.filter(m => m.estadoAdopcion === 'Adoptado').length}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Adoptados</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>{mascotas.length}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="🔍 Buscar por nombre o raza..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={`col-span-1 md:col-span-2 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'bg-white border border-gray-300'}`}
          />
          
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={`px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white border border-gray-300'}`}
          >
            <option value="Todos">Todos los estados</option>
            <option value="Disponible">Disponible</option>
            <option value="Pendiente">En proceso</option>
            <option value="Adoptado">Adoptado</option>
          </select>
        </div>

        {/* Tabla de mascotas */}
        <div className={`rounded-2xl shadow-lg overflow-hidden ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
          {mascotasFiltradas.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-100'}`}>
                  <tr>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nombre</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Raza</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Edad</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tamaño</th>
                    <th className={`px-6 py-4 text-left font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Estado</th>
                    <th className={`px-6 py-4 text-center font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {mascotasFiltradas.map((m) => (
                    <tr key={m._id} className={`border-b transition ${darkMode ? 'border-gray-700 hover:bg-gray-800' : 'hover:bg-gray-50'}`}>
                      <td className="px-6 py-4">
                        <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{m.nombre}</p>
                      </td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{m.raza}</td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{m.edad} {m.unidadEdad || 'años'}</td>
                      <td className={`px-6 py-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{m.tamano || m.tamaño}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getEstadoColor(m.estadoAdopcion)}`}>
                          {m.estadoAdopcion === 'Pendiente' ? 'En proceso' : m.estadoAdopcion}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setMascotaSeleccionada(m)}
                          className={`font-bold ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-800'}`}
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={`text-center py-12 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              <p className="text-lg">No se encontraron mascotas</p>
            </div>
          )}
        </div>

        {/* Modal de detalles */}
        {mascotaSeleccionada && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className={`rounded-2xl max-w-2xl w-full p-8 space-y-6 max-h-96 overflow-y-auto ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
              <div className="space-y-2">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascotaSeleccionada.nombre}</h2>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{mascotaSeleccionada.raza}</p>
              </div>

              {mascotaSeleccionada.urlsImagenes && mascotaSeleccionada.urlsImagenes.length > 0 && (
                <div className="rounded-lg overflow-hidden">
                  <img 
                    src={getImageUrl(mascotaSeleccionada.urlsImagenes[0])} 
                    alt={mascotaSeleccionada.nombre}
                    className="w-full h-48 object-cover"
                            onError={(e) => { e.target.src = 'https://placehold.co/200?text=Sin+Foto'; }}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Edad</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascotaSeleccionada.edad} {mascotaSeleccionada.unidadEdad || 'años'}</p>
                </div>
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tamaño</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascotaSeleccionada.tamano || mascotaSeleccionada.tamaño}</p>
                </div>
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Ubicación</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascotaSeleccionada.ubicacion}</p>
                </div>
                <div>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Historial de salud</p>
                  <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascotaSeleccionada.historiaSalud || '-'}</p>
                </div>
              </div>

              <div>
                <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Historia</p>
                <p className={`${darkMode ? 'text-white' : 'text-[#221810]'}`}>{mascotaSeleccionada.historia}</p>
              </div>

              <div>
                <p className={`text-sm mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Estado de adopción</p>
                <select
                  value={mascotaSeleccionada.estadoAdopcion}
                  onChange={(e) => cambiarEstado(mascotaSeleccionada._id, e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-300'}`}
                >
                  <option value="Disponible">Disponible</option>
                  <option value="Pendiente">En proceso</option>
                  <option value="Adoptado">Adoptado</option>
                </select>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  onClick={() => setMascotaSeleccionada(null)}
                  className={`flex-1 px-4 py-2 rounded-lg font-bold transition ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    eliminarMascota(mascotaSeleccionada._id);
                  }}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Botón volver */}
        <button
          onClick={() => navigate('/admin/panel')}
          className={`w-full font-bold py-3 rounded-lg transition-colors ${darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
        >
          ← Volver
        </button>
      </div>
    </DashboardLayout>
  );
}
