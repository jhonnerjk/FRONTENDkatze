import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MainLayout from '../components/Layout/MainLayout';
import Button from '../components/UI/Button';
import ImageUploader from '../components/UI/ImageUploader';
import postService from '../services/postService';
import PostCard from '../components/Comunidad/PostCard';

const PUBLICACIONES_EJEMPLO = [
  {
    _id: '1',
    titulo: '¡Mi nuevo gatito rescatado! 🐱',
    contenido: 'Hoy adopté a Luna y estoy muy feliz. Gracias a Katze por hacer esto posible. Les comparto mi experiencia...',
    categoria: 'Historias',
    autor: { nombre: 'María González', tipoUsuario: 'Adoptante' },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    likes: 24,
    comentarios: 8
  },
  {
    _id: '2',
    titulo: 'Consejos para nuevos adoptantes',
    contenido: 'Como rescatista con 5 años de experiencia, quiero compartir algunos consejos importantes para quienes están adoptando por primera vez...',
    categoria: 'Consejos',
    autor: { nombre: 'Carlos Pérez', tipoUsuario: 'Rescatista' },
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    likes: 42,
    comentarios: 15
  },
  {
    _id: '3',
    titulo: '¿Cómo introducir un gato nuevo a mi hogar?',
    contenido: 'Tengo dos gatos en casa y quiero adoptar uno más. ¿Alguien tiene experiencia con esto? ¿Cuánto tiempo toma la adaptación?',
    categoria: 'Preguntas',
    autor: { nombre: 'Ana Torres', tipoUsuario: 'Adoptante' },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    likes: 12,
    comentarios: 23
  }
];

export default function ComunidadPage() {
  const { isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
    useEffect(() => {
      const cargarPublicaciones = async () => {
        try {
          setLoading(true);
          const data = await postService.getAll();
          setPublicaciones(data);
        } catch (error) {
          console.error('Error cargando publicaciones:', error);
          toast.error('Error al cargar las publicaciones');
        } finally {
          setLoading(false);
        }
      };
      cargarPublicaciones();
    }, []);

  const [nuevaPublicacion, setNuevaPublicacion] = useState({
    titulo: '',
    contenido: '',
    categoria: 'General',
    imageIds: []
  });

  const handleCrearPublicacion = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Debes iniciar sesión para publicar');
      return;
    }
    if (!nuevaPublicacion.titulo.trim() || !nuevaPublicacion.contenido.trim()) {
      alert('El título y contenido son obligatorios');
      return;
    }

    const crearPost = async () => {
      try {
        const nuevoPost = await postService.create(nuevaPublicacion);
        setPublicaciones([nuevoPost, ...publicaciones]);
        setNuevaPublicacion({ titulo: '', contenido: '', categoria: 'General', imageIds: [] });
        setModalOpen(false);
        toast.success('¡Publicación creada exitosamente!');
      } catch (error) {
        console.error('Error creando publicación:', error);
        toast.error('Error al crear la publicación');
      }
    };
    crearPost();
  };

  const handleEliminarPost = async (postId) => {
    if (!window.confirm('¿Eliminar esta publicación?')) return;
    try {
      await postService.delete(postId);
      setPublicaciones(publicaciones.filter(p => p._id !== postId));
      toast.success('Publicación eliminada');
    } catch (error) {
      console.error('Error eliminando publicación:', error);
      toast.error('Error al eliminar la publicación');
    }
  };

  const publicacionesFiltradas = filtroCategoria === 'Todas' 
    ? publicaciones 
    : publicaciones.filter(p => p.categoria === filtroCategoria);

  return (
    <MainLayout>
      <div className={`max-w-5xl mx-auto px-4 py-12 ${darkMode ? 'bg-gray-900 text-gray-100' : ''}`}>
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-4xl font-bold mb-3 ${
            darkMode ? 'text-white' : 'text-[#221810]'
          }`}>
            Comunidad Katze 💬
          </h1>
          <p className={`text-lg ${
            darkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            Comparte historias, consejos y experiencias con otros amantes de los animales
          </p>
        </div>

        {/* Crear Publicación */}
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl shadow-sm border p-6 mb-6`}>
          {isAuthenticated ? (
            <button
              onClick={() => setModalOpen(true)}
              className={`w-full flex items-center gap-3 p-4 rounded-lg transition text-left ${darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-100' : 'bg-gray-50 hover:bg-gray-100 text-gray-500'}`}
            >
              <span className="text-2xl">✍️</span>
              <span className={darkMode ? 'text-gray-200' : 'text-gray-500'}>¿Qué quieres compartir hoy?</span>
            </button>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-600 mb-4">Inicia sesión para compartir con la comunidad</p>
              <Button variant="primary" onClick={() => window.location.href = '/login'}>
                Iniciar Sesión
              </Button>
            </div>
          )}
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['Todas', 'General', 'Historias', 'Consejos', 'Preguntas', 'Eventos'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFiltroCategoria(cat)}
              className={`px-4 py-2 rounded-full transition whitespace-nowrap text-sm font-medium border-2 ${
                filtroCategoria === cat
                  ? 'bg-[#ec7113] border-[#ec7113] text-gray-900'
                  : darkMode
                    ? 'bg-gray-100 border-gray-300 text-gray-900 hover:border-[#ec7113] hover:bg-orange-50'
                    : 'bg-white border-gray-200 text-gray-900 hover:border-[#ec7113] hover:bg-orange-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Lista de Publicaciones */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">Cargando publicaciones...</p>
        </div>
      ) : publicacionesFiltradas.length === 0 ? (
        <div className={`${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white'} rounded-xl shadow-sm border border-gray-200 p-12 text-center`}>
          <p className="text-lg">No hay publicaciones en esta categoría aún</p>
        </div>
      ) : (
        <div className="space-y-6">
          {publicacionesFiltradas.map((pub) => (
            <PostCard
              key={pub._id}
              post={pub}
              onDelete={() => handleEliminarPost(pub._id)}
              onLikeChange={async (id) => {
                try {
                  const postActualizado = await postService.toggleLike(id);
                  setPublicaciones((prev) => prev.map((p) => 
                    p._id === id ? postActualizado : p
                  ));
                } catch (error) {
                  console.error('Error updating like:', error);
                }
              }}
              darkMode={darkMode}
            />
          ))}
        </div>
      )}
      </div>

      {/* Modal Crear Publicación */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-[#221810]">Nueva Publicación</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCrearPublicacion}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#221810] mb-2">
                    Categoría
                  </label>
                  <select
                    value={nuevaPublicacion.categoria}
                    onChange={(e) => setNuevaPublicacion({ ...nuevaPublicacion, categoria: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113]"
                  >
                    <option value="General">General</option>
                    <option value="Historias">Historias</option>
                    <option value="Consejos">Consejos</option>
                    <option value="Preguntas">Preguntas</option>
                    <option value="Eventos">Eventos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#221810] mb-2">
                    Título
                  </label>
                  <input
                    type="text"
                    value={nuevaPublicacion.titulo}
                    onChange={(e) => setNuevaPublicacion({ ...nuevaPublicacion, titulo: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113]"
                    placeholder="Escribe un título llamativo..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#221810] mb-2">
                    Contenido
                  </label>
                  <textarea
                    value={nuevaPublicacion.contenido}
                    onChange={(e) => setNuevaPublicacion({ ...nuevaPublicacion, contenido: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] min-h-[200px]"
                    placeholder="Comparte tu historia, consejo o pregunta..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#221810] mb-2">
                    Imágenes (opcional)
                  </label>
                  <ImageUploader 
                    onImagesUploaded={(imageIds) => setNuevaPublicacion({ ...nuevaPublicacion, imageIds })}
                    multiple={true}
                    maxFiles={3}
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" variant="primary">
                  Publicar
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
