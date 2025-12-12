import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import PostCard from '../components/Comunidad/PostCard'; // Reutilizamos la tarjeta
import postService from '../services/postService';
import Button from '../components/UI/Button';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

export default function PostDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { darkMode } = useTheme();
  
  const [post, setPost] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [respuestaActiva, setRespuestaActiva] = useState(null);
  const [textoRespuesta, setTextoRespuesta] = useState('');
  const [loading, setLoading] = useState(true);

  // Cargar Post y Comentarios
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const postData = await postService.getById(id);
        setPost(postData);
        setComentarios(postData.comentarios || []);
      } catch {
        toast.error("Error al cargar la publicación");
        navigate('/comunidad');
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, [id, navigate]);

  // Enviar Comentario
  const handleComentar = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error("Inicia sesión para comentar");
    if (!nuevoComentario.trim()) return;

    try {
      const postActualizado = await postService.agregarComentario(id, nuevoComentario);
      toast.success("Comentario agregado");
      setNuevoComentario('');
      setComentarios(postActualizado.comentarios || []);
      setPost(postActualizado);
    } catch {
      toast.error("Error al comentar");
    }
  };

  // Eliminar comentario
  const handleEliminarComentario = async (comentarioId) => {
    if (!window.confirm('¿Eliminar este comentario?')) return;
    try {
      const postActualizado = await postService.eliminarComentario(id, comentarioId);
      setComentarios(postActualizado.comentarios || []);
      setPost(postActualizado);
      toast.success("Comentario eliminado");
    } catch {
      toast.error("Error al eliminar comentario");
    }
  };

  // Agregar respuesta
  const handleAgregarRespuesta = async (comentarioId) => {
    if (!isAuthenticated) return toast.error("Inicia sesión para responder");
    if (!textoRespuesta.trim()) return;

    try {
      const postActualizado = await postService.agregarRespuesta(id, comentarioId, textoRespuesta);
      setComentarios(postActualizado.comentarios || []);
      setPost(postActualizado);
      setTextoRespuesta('');
      setRespuestaActiva(null);
      toast.success("Respuesta agregada");
    } catch {
      toast.error("Error al responder");
    }
  };

  // Eliminar respuesta
  const handleEliminarRespuesta = async (comentarioId, respuestaId) => {
    if (!window.confirm('¿Eliminar esta respuesta?')) return;
    try {
      const postActualizado = await postService.eliminarRespuesta(id, comentarioId, respuestaId);
      setComentarios(postActualizado.comentarios || []);
      setPost(postActualizado);
      toast.success("Respuesta eliminada");
    } catch {
      toast.error("Error al eliminar respuesta");
    }
  };

  return (
    <MainLayout>
      <div className={`max-w-2xl mx-auto px-4 py-12 min-h-screen ${
        darkMode ? 'bg-transparent' : 'bg-transparent'
      }`}>
        <button onClick={() => navigate(-1)} className={`mb-6 font-bold transition-colors ${
          darkMode ? 'text-gray-400 hover:text-[#ec7113]' : 'text-gray-500 hover:text-primary'
        }`}>
          ← Volver a Comunidad
        </button>

        {loading ? (
          <div className="text-center">Cargando...</div>
        ) : post && (
          <>
            {/* Post Principal */}
            <PostCard post={post} darkMode={darkMode} />

            {/* Sección de Comentarios */}
            <div className={`rounded-3xl shadow-2xl border p-6 mt-6 backdrop-blur-xl ${
              darkMode 
                ? 'bg-gray-900/90 border-gray-700/50 shadow-black/50' 
                : 'bg-white/90 border-white/20 shadow-gray-900/10'
            }`}>
              <h3 className={`font-bold text-lg mb-6 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>Comentarios ({comentarios.length})</h3>

              {/* Lista */}
              <div className="space-y-4 mb-8">
                {comentarios.length > 0 ? (
                  comentarios.map((c) => (
                    <div key={c._id}>
                      {/* Comentario principal */}
                      <div className={`p-4 rounded-xl border ${
                        darkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-100'
                      }`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                            darkMode ? 'bg-gray-600 text-gray-200' : 'bg-gray-200 text-gray-700'
                          }`}>
                            {c.usuario?.nombre?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`font-bold text-sm ${
                                darkMode ? 'text-white' : 'text-[#221810]'
                              }`}>{c.usuario?.nombre || 'Usuario'}</span>
                              <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>•</span>
                              <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                {new Date(c.createdAt).toLocaleDateString('es-ES', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                            <p className={`text-sm mb-2 ${
                              darkMode ? 'text-gray-300' : 'text-gray-700'
                            }`}>{c.contenido}</p>
                            
                            {/* Botones de acción */}
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => setRespuestaActiva(respuestaActiva === c._id ? null : c._id)}
                                className={`text-xs font-semibold ${
                                  darkMode ? 'text-gray-400 hover:text-[#ec7113]' : 'text-gray-600 hover:text-[#ec7113]'
                                } transition-colors`}
                              >
                                {respuestaActiva === c._id ? 'Cancelar' : 'Responder'}
                              </button>
                              {(user?._id === c.usuario?._id || user?.tipoUsuario === 'Administrador') && (
                                <button
                                  onClick={() => handleEliminarComentario(c._id)}
                                  className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors"
                                >
                                  Eliminar
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Formulario de respuesta */}
                        {respuestaActiva === c._id && (
                          <div className="mt-3 ml-13 flex gap-2">
                            <textarea
                              className={`flex-1 p-2 border rounded-lg focus:outline-none focus:border-[#ec7113] text-sm resize-none ${
                                darkMode 
                                  ? 'bg-gray-600 border-gray-500 text-white placeholder-gray-400' 
                                  : 'bg-white border-gray-200 text-gray-900'
                              }`}
                              rows="2"
                              placeholder="Escribe una respuesta..."
                              value={textoRespuesta}
                              onChange={(e) => setTextoRespuesta(e.target.value)}
                            />
                            <button
                              onClick={() => handleAgregarRespuesta(c._id)}
                              disabled={!textoRespuesta.trim()}
                              className="px-3 py-1 bg-[#ec7113] text-white rounded-lg text-sm font-semibold hover:bg-[#d66110] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                              Enviar
                            </button>
                          </div>
                        )}

                        {/* Respuestas anidadas */}
                        {c.respuestas && c.respuestas.length > 0 && (
                          <div className="mt-3 ml-13 space-y-3">
                            {c.respuestas.map((r) => (
                              <div key={r._id} className={`p-3 rounded-lg border ${
                                darkMode ? 'bg-gray-600/50 border-gray-500' : 'bg-white border-gray-200'
                              }`}>
                                <div className="flex items-start gap-2">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                                    darkMode ? 'bg-gray-500 text-gray-200' : 'bg-gray-100 text-gray-700'
                                  }`}>
                                    {r.usuario?.nombre?.[0]?.toUpperCase() || '?'}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className={`font-bold text-xs ${
                                        darkMode ? 'text-white' : 'text-[#221810]'
                                      }`}>{r.usuario?.nombre || 'Usuario'}</span>
                                      <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>•</span>
                                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        {new Date(r.createdAt).toLocaleDateString('es-ES', {
                                          day: 'numeric',
                                          month: 'short',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </span>
                                      {(user?._id === r.usuario?._id || user?.tipoUsuario === 'Administrador') && (
                                        <button
                                          onClick={() => handleEliminarRespuesta(c._id, r._id)}
                                          className="text-xs text-red-500 hover:text-red-700 ml-auto"
                                        >
                                          ✕
                                        </button>
                                      )}
                                    </div>
                                    <p className={`text-xs ${
                                      darkMode ? 'text-gray-300' : 'text-gray-700'
                                    }`}>{r.contenido}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    <p className="text-sm">No hay comentarios aún.</p>
                    <p className="text-xs mt-1">¡Sé el primero en comentar!</p>
                  </div>
                )}
              </div>

              {/* Formulario */}
              <form onSubmit={handleComentar} className="flex gap-3 items-end">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  darkMode ? 'bg-gray-600 text-gray-200' : 'bg-gray-200 text-gray-700'
                }`}>
                  {isAuthenticated ? (user?.nombre?.[0]?.toUpperCase() || 'U') : '?'}
                </div>
                <textarea
                  className={`flex-1 p-3 border rounded-xl focus:outline-none focus:border-[#ec7113] text-sm resize-none transition-colors ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:bg-gray-600' 
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:bg-white'
                  }`}
                  rows="3"
                  placeholder={isAuthenticated ? "Escribe un comentario..." : "Inicia sesión para comentar"}
                  value={nuevoComentario}
                  onChange={(e) => setNuevoComentario(e.target.value)}
                  disabled={!isAuthenticated}
                ></textarea>
                <Button type="submit" variant="primary" className="px-5 py-2.5" disabled={!isAuthenticated || !nuevoComentario.trim()}>
                  Publicar
                </Button>
              </form>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}