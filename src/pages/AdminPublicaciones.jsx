import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AdminPublicaciones() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [publicacionSeleccionada, setPublicacionSeleccionada] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.tipoUsuario !== 'Administrador') {
      navigate('/login');
      return;
    }
    cargarPublicaciones();
  }, [isAuthenticated, user?.tipoUsuario, navigate]);

  const cargarPublicaciones = async () => {
    try {
      setLoading(true);
      const res = await api.get('/posts');
      setPublicaciones(res.data || []);
    } catch (error) {
      console.error('Error cargando publicaciones:', error);
      toast.error('Error cargando publicaciones');
    } finally {
      setLoading(false);
    }
  };

  const eliminarPublicacion = async (publicacionId) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta publicación?')) return;
    
    try {
      await api.delete(`/posts/${publicacionId}`);
      setPublicaciones(publicaciones.filter(p => p._id !== publicacionId));
      setPublicacionSeleccionada(null);
      toast.success('Publicación eliminada ✅');
    } catch (error) {
      console.error('Error eliminando publicación:', error);
      toast.error('Error eliminando publicación');
    }
  };

  const publicacionesFiltradas = publicaciones.filter(p => {
    if (filtroEstado === 'Todos') return true;
    if (filtroEstado === 'Activas') return !p.eliminada;
    if (filtroEstado === 'Eliminadas') return p.eliminada;
    return true;
  });

  const estadísticas = {
    total: publicaciones.length,
    activas: publicaciones.filter(p => !p.eliminada).length,
    eliminadas: publicaciones.filter(p => p.eliminada).length,
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-96">
          <div className={`text-xl ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Cargando publicaciones...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#ec7113] to-orange-500 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">📝 Moderación de Publicaciones</h1>
          <p className="text-lg opacity-90">Total: {publicaciones.length} publicaciones en comunidad</p>
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid grid-cols-3 gap-4">
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>{estadísticas.total}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>{estadísticas.activas}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Activas</p>
          </div>
          <div className={`rounded-lg shadow p-4 text-center ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white'}`}>
            <p className={`text-2xl font-bold ${darkMode ? 'text-red-400' : 'text-red-600'}`}>{estadísticas.eliminadas}</p>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Eliminadas</p>
          </div>
        </div>

        {/* Filtro */}
        <div>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className={`px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white border border-gray-300'}`}
          >
            <option value="Todos">Todos</option>
            <option value="Activas">Activas</option>
            <option value="Eliminadas">Eliminadas</option>
          </select>
        </div>

        {/* Lista de publicaciones */}
        <div className="space-y-4">
          {publicacionesFiltradas.length > 0 ? (
            publicacionesFiltradas.map((pub) => (
              <div 
                key={pub._id} 
                className={`rounded-2xl shadow-lg p-6 transition ${darkMode ? 'bg-gray-900 border border-gray-700 hover:shadow-2xl' : 'bg-white hover:shadow-xl'}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                      {pub.autor?.nombre || 'Usuario desconocido'}
                    </h3>
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                      {new Date(pub.createdAt).toLocaleDateString('es-MX')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    pub.eliminada 
                      ? (darkMode ? 'bg-red-950/50 text-red-300' : 'bg-red-100 text-red-700')
                      : (darkMode ? 'bg-green-950/50 text-green-300' : 'bg-green-100 text-green-700')
                  }`}>
                    {pub.eliminada ? 'Eliminada' : 'Activa'}
                  </span>
                </div>

                <p className={`mb-4 line-clamp-3 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>{pub.contenido || pub.content}</p>

                <div className={`flex gap-2 text-sm mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  <span>❤️ {pub.likes?.length || 0} likes</span>
                  <span>💬 {pub.comentarios?.length || 0} comentarios</span>
                </div>

                <button
                  onClick={() => setPublicacionSeleccionada(pub)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition"
                >
                  Ver Detalles
                </button>
              </div>
            ))
          ) : (
            <div className={`rounded-2xl shadow-lg p-12 text-center ${darkMode ? 'bg-gray-900 border border-gray-700 text-gray-500' : 'bg-white text-gray-400'}`}>
              <p className="text-lg">No se encontraron publicaciones</p>
            </div>
          )}
        </div>

        {/* Modal de detalles */}
        {publicacionSeleccionada && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setPublicacionSeleccionada(null)}>
            <div 
              className={`rounded-3xl max-w-2xl w-full p-8 space-y-6 max-h-[80vh] overflow-y-auto backdrop-blur-xl border shadow-2xl ${
                darkMode 
                  ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
                  : 'bg-white/90 border-white/20 shadow-gray-900/10'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Publicado por</p>
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
                  {publicacionSeleccionada.autor?.nombre || 'Usuario desconocido'}
                </h2>
                <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                  {new Date(publicacionSeleccionada.createdAt).toLocaleDateString('es-MX', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              <div className={`border-t border-b py-4 ${darkMode ? 'border-gray-700' : ''}`}>
                <p className={`whitespace-pre-wrap ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{publicacionSeleccionada.contenido || publicacionSeleccionada.content}</p>
              </div>

              <div className={`flex gap-4 text-sm ${darkMode ? 'text-gray-400' : ''}`}>
                <span className="flex items-center gap-1">❤️ {publicacionSeleccionada.likes?.length || 0} likes</span>
                <span className="flex items-center gap-1">💬 {publicacionSeleccionada.comentarios?.length || 0} comentarios</span>
              </div>

              {publicacionSeleccionada.comentarios && publicacionSeleccionada.comentarios.length > 0 && (
                <div>
                  <p className={`text-sm font-bold mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Comentarios ({publicacionSeleccionada.comentarios.length})</p>
                  <div className={`rounded-lg p-4 space-y-3 max-h-40 overflow-y-auto backdrop-blur-md border ${darkMode ? 'bg-gray-800/50 border-gray-700/30' : 'bg-gray-50/50 border-gray-200/30'}`}>
                    {publicacionSeleccionada.comentarios.map((comment, i) => (
                      <div key={i} className="text-sm">
                        <p className={`font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{comment.usuario?.nombre || 'Usuario'}</p>
                        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{comment.contenido}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className={`p-4 rounded-lg backdrop-blur-md border ${darkMode ? 'bg-gray-800/50 border-gray-700/30' : 'bg-gray-100/50 border-gray-200/30'}`}>
                <p className={`text-sm font-bold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Información de usuario</p>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Email: {publicacionSeleccionada.autor?.correo || '-'}
                </p>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Tipo: {publicacionSeleccionada.autor?.tipoUsuario || '-'}
                </p>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  onClick={() => setPublicacionSeleccionada(null)}
                  className={`flex-1 px-4 py-2 rounded-lg font-bold transition backdrop-blur-md border ${darkMode ? 'bg-gray-800/50 border-gray-700/30 text-white hover:bg-gray-700/60' : 'bg-gray-200/50 border-gray-300/30 text-gray-700 hover:bg-gray-300/60'}`}
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    eliminarPublicacion(publicacionSeleccionada._id);
                  }}
                  className="flex-1 px-4 py-2 bg-red-500/80 backdrop-blur-md border border-red-400/30 text-white rounded-lg font-bold hover:bg-red-600/80 transition"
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
