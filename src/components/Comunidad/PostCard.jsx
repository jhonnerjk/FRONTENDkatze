import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import postService from '../../services/postService';
import uploadService from '../../services/uploadService';
import toast from 'react-hot-toast';

export default function PostCard({ post, onDelete, onLikeChange, darkMode = false }) {
  const { user } = useAuth();
  const [liked, setLiked] = React.useState(
    post.likes?.some(like => like._id === user?._id || like === user?._id) || false
  );
  const [likesCount, setLikesCount] = React.useState(post.likes?.length || 0);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    try {
      const newLikedState = !liked;
      setLiked(newLikedState);
      setLikesCount(newLikedState ? likesCount + 1 : likesCount - 1);
      await postService.toggleLike(post._id);
      onLikeChange?.(post._id, newLikedState);
    } catch {
      toast.error('Error al actualizar like');
      // Revertir los cambios si hay error
      setLiked(!liked);
      setLikesCount(!liked ? likesCount + 1 : likesCount - 1);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!window.confirm('¿Eliminar este post?')) return;

    setIsDeleting(true);
    try {
      await postService.delete(post._id);
      toast.success('Post eliminado');
      onDelete?.(post._id);
    } catch {
      toast.error('Error al eliminar post');
    } finally {
      setIsDeleting(false);
    }
  };

  const getImageUrl = () => {
    const firstId = post.imageIds?.[0] || post.imagen || post.imagenUrl;
    if (!firstId) return 'https://placehold.co/800x400?text=Sin+Imagen';
    if (typeof firstId === 'string' && firstId.startsWith('http')) return firstId;
    return uploadService.getImageUrl(firstId);
  };

  const getCategoryColor = (categoria) => {
    const colors = {
      General: darkMode ? 'bg-blue-900/50 text-blue-300 border-blue-700' : 'bg-blue-50 text-blue-700 border-blue-200',
      Historias: darkMode ? 'bg-purple-900/50 text-purple-300 border-purple-700' : 'bg-purple-50 text-purple-700 border-purple-200',
      Consejos: darkMode ? 'bg-green-900/50 text-green-300 border-green-700' : 'bg-green-50 text-green-700 border-green-200',
      Preguntas: darkMode ? 'bg-orange-900/50 text-orange-300 border-orange-700' : 'bg-orange-50 text-orange-700 border-orange-200',
      Eventos: darkMode ? 'bg-pink-900/50 text-pink-300 border-pink-700' : 'bg-pink-50 text-pink-700 border-pink-200'
    };
    return colors[categoria] || colors.General;
  };

  return (
    <Link 
      to={`/comunidad/${post._id}`}
      className={`block rounded-2xl overflow-hidden transition-all duration-300 mb-6 ${
        darkMode 
          ? 'bg-gray-800 border border-gray-700 hover:border-orange-500/50 shadow-lg hover:shadow-2xl hover:shadow-orange-900/20' 
          : 'bg-white border border-gray-200 hover:border-orange-300 shadow-md hover:shadow-xl hover:shadow-orange-100'
      }`}
    >
      {/* Header con título y categoría */}
      <div className={`p-5 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className={`font-bold text-xl mb-2 leading-tight ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>
              {post.titulo}
            </h3>
            <div className="flex items-center gap-2 text-sm">
              <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {post.autor?.nombre || post.author?.nombre || 'Usuario'}
              </span>
              <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}></span>
              <span className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                {new Date(post.createdAt || post.fechaCreacion || Date.now()).toLocaleDateString('es-ES', { 
                  day: 'numeric', 
                  month: 'short', 
                  year: 'numeric' 
                })}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Badge de categoría */}
            <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${getCategoryColor(post.categoria)}`}>
              {post.categoria || 'General'}
            </span>
            
            {/* Botón eliminar */}
            {user?._id === post.autor?._id && (
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className={`p-2 rounded-full transition-colors ${
                  darkMode 
                    ? 'hover:bg-red-900/30 text-red-400 hover:text-red-300' 
                    : 'hover:bg-red-50 text-red-500 hover:text-red-700'
                }`}
              >
                
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Imagen centrada */}
      <div className="w-full">
        <img
          src={getImageUrl()}
          alt={post.titulo}
          className="w-full h-80 object-cover"
          onError={(e) => {
            e.target.src = 'https://placehold.co/800x400?text=Error+al+cargar';
          }}
        />
      </div>

      {/* Contenido y stats */}
      <div className="p-5">
        <p className={`text-base leading-relaxed mb-4 ${
          darkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>
          {post.contenido}
        </p>

        {/* Stats de interacción */}
        <div className={`flex items-center gap-6 pt-4 border-t ${
          darkMode ? 'border-gray-700' : 'border-gray-100'
        }`}>
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 font-medium transition-colors ${
              liked 
                ? 'text-[#ec7113]' 
                : darkMode ? 'text-gray-400 hover:text-[#ec7113]' : 'text-gray-500 hover:text-[#ec7113]'
            }`}
          >
            <span className="text-lg">{liked ? '❤️' : '🤍'}</span>
            <span>{likesCount}</span>
          </button>
          <div className={`flex items-center gap-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <span className="text-lg">💬</span>
            <span className="font-medium">{post.comentarios?.length || 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
