import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MainLayout from '../components/Layout/MainLayout';
import Button from '../components/UI/Button';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import mascotaService from '../services/mascotaService';
import toast from 'react-hot-toast';

const HEALTH_TAGS = ['Esterilizado', 'Vacunado'];
const CHARACTER_TAGS = ['Sociable', 'Juguetón', 'Tímido', 'Independiente', 'Cariñoso'];
const SIZE_OPTIONS = [
  { value: 'Chico', label: '🐱 Chico', emoji: '🐱' },
  { value: 'Mediano', label: '😺 Mediano', emoji: '😺' },
  { value: 'Grande', label: '🐈 Grande', emoji: '🐈' }
];

export default function EditPetPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    edad: 1,
    unidadEdad: 'meses',
    tamano: 'Mediano',
    ubicacion: '',
    historia: '',
    imageIds: [],
    tagsHealth: [],
    tagsCharacter: [],
    raza: ''
  });

  const [currentImageUrl, setCurrentImageUrl] = useState(null);
  const [newImageFile, setNewImageFile] = useState(null);

  // 1. Cargar datos al iniciar
  useEffect(() => {
    const fetchMascota = async () => {
      try {
        const data = await mascotaService.getById(id);
        setFormData({
          nombre: data.nombre,
          edad: data.edad,
          unidadEdad: data.unidadEdad || 'meses',
          tamano: data.tamano || 'Mediano',
          ubicacion: data.ubicacion,
          historia: data.historia || '',
          imageIds: data.urlsImagenes || [],
          tagsHealth: data.tags?.salud || [],
          tagsCharacter: data.tags?.caracter || [],
          raza: data.raza || ''
        });

        // Manejo de URL para preview
        if (data.urlsImagenes && data.urlsImagenes.length > 0) {
          let img = data.urlsImagenes[0];
          if (!img.startsWith('http')) img = `http://localhost:5000/uploads/${img}`;
          setCurrentImageUrl(img);
        }
      } catch {
        toast.error('Error al cargar datos de la mascota');
        navigate('/dashboard-rescatista');
      } finally {
        setLoading(false);
      }
    };
    fetchMascota();
  }, [id, navigate]);

  // Validar que sea rescatista (después del useEffect)
  if (!isAuthenticated || user?.tipoUsuario !== 'Rescatista') {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto px-4 py-12 text-center">
          <p className={`mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Solo rescatistas pueden editar mascotas</p>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Volver al Dashboard
          </Button>
        </div>
      </MainLayout>
    );
  }

  const toggleHealthTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tagsHealth: prev.tagsHealth.includes(tag)
        ? prev.tagsHealth.filter(t => t !== tag)
        : [...prev.tagsHealth, tag]
    }));
  };

  const toggleCharacterTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tagsCharacter: prev.tagsCharacter.includes(tag)
        ? prev.tagsCharacter.filter(t => t !== tag)
        : [...prev.tagsCharacter, tag]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nombre.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }

    if (!formData.ubicacion.trim()) {
      toast.error('La ubicación es obligatoria');
      return;
    }

    setSaving(true);

    try {
      // Usamos JSON simple para evitar problemas de parseo en el backend
      const payload = {
        nombre: formData.nombre,
        edad: formData.edad,
        unidadEdad: formData.unidadEdad,
        tamano: formData.tamano,
        ubicacion: formData.ubicacion,
        historia: formData.historia,
        raza: formData.raza || 'Mestizo',
        tags: {
          salud: formData.tagsHealth,
          caracter: formData.tagsCharacter
        }
      };

      // Nota: soporte de carga de nueva imagen no está habilitado en backend actual

      await Promise.all([
        mascotaService.update(id, payload),
        new Promise(resolve => setTimeout(resolve, 800))
      ]);

      toast.success('¡Mascota actualizada exitosamente! 🐾');
      // Redirigir a la página de detalle de la mascota para ver los cambios
      // Agregar un timestamp para forzar recarga
      navigate(`/mascotas/${id}?refresh=${Date.now()}`);
    } catch (error) {
      console.error('Error al actualizar:', error);
      toast.error(error.response?.data?.mensaje || 'Error al actualizar la mascota');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-20">Cargando...</div>;

  return (
    <MainLayout>
      {saving && <LoadingSpinner message="Actualizando tu mascota..." />}
      
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>
            Editar Mascota ✏️
          </h1>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Actualiza la información de tu mascota
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Foto Principal */}
          <div className={`rounded-xl shadow-sm p-6 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'}`}>
            <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Foto Principal 📸</h2>
            <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {currentImageUrl ? 'Foto actual:' : 'Sin foto'}
            </p>

            {!newImageFile && currentImageUrl && (
              <div className={`mb-4 w-40 h-40 rounded-lg overflow-hidden ${darkMode ? 'border border-gray-700' : 'border border-gray-200'}`}>
                <img
                  src={currentImageUrl}
                  alt="Mascota actual"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setNewImageFile(e.target.files[0])}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-[#ec7113] hover:file:bg-orange-100"
            />
            <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Sube una foto solo si quieres cambiar la actual.</p>
          </div>

          {/* Información Básica */}
          <div className={`rounded-xl shadow-sm p-6 space-y-6 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'}`}>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Información Básica</h2>

            {/* Nombre */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Nombre *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej: Luna, Michi, Pelón..."
                className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-300'}`}
                required
              />
            </div>

            {/* Edad */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Edad *
              </label>
              <div className="flex gap-3">
                <input
                  type="number"
                  min="0"
                  value={formData.edad}
                  onChange={(e) => setFormData({ ...formData, edad: parseInt(e.target.value) || 0 })}
                  className={`flex-1 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-300'}`}
                  placeholder="Ej: 3"
                />
                <select
                  value={formData.unidadEdad}
                  onChange={(e) => setFormData({ ...formData, unidadEdad: e.target.value })}
                  className={`px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-300'}`}
                >
                  <option value="meses">Meses</option>
                  <option value="años">Años</option>
                </select>
              </div>
            </div>

            {/* Tamaño */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Tamaño *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {SIZE_OPTIONS.map((size) => (
                  <button
                    key={size.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, tamano: size.value })}
                    className={`p-4 rounded-lg border-2 transition font-semibold text-center ${
                      formData.tamano === size.value
                        ? 'border-[#ec7113] bg-orange-50 text-[#ec7113]'
                        : darkMode
                          ? 'border-gray-700 bg-gray-800 text-gray-300 hover:border-gray-600'
                          : 'border-gray-200 hover:border-[#ec7113]'
                    }`}
                  >
                    <div className="text-3xl mb-2">{size.emoji}</div>
                    {size.value}
                  </button>
                ))}
              </div>
            </div>

            {/* Raza (Opcional) */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Raza (Opcional)
              </label>
              <input
                type="text"
                value={formData.raza}
                onChange={(e) => setFormData({ ...formData, raza: e.target.value })}
                placeholder="Ej: Persa, Siames, Mestizo..."
                className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-300'}`}
              />
            </div>

            {/* Ubicación */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Ubicación *
              </label>
              <input
                type="text"
                value={formData.ubicacion}
                onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                placeholder="Ej: San Isidro, Lima"
                className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-300'}`}
                required
              />
            </div>
          </div>

          {/* Etiquetas Rápidas */}
          <div className={`rounded-xl shadow-sm p-6 space-y-6 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'}`}>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Características</h2>

            {/* Salud */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Estado de Salud
              </label>
              <div className="flex flex-wrap gap-3">
                {HEALTH_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleHealthTag(tag)}
                    className={`px-4 py-2 rounded-full border-2 transition font-medium ${
                      formData.tagsHealth.includes(tag)
                        ? 'border-[#ec7113] bg-orange-50 text-[#ec7113]'
                        : darkMode
                          ? 'border-gray-700 text-gray-300 bg-gray-800 hover:border-gray-600'
                          : 'border-gray-300 text-gray-700 hover:border-[#ec7113]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Carácter */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${darkMode ? 'text-gray-300' : 'text-[#221810]'}`}>
                Carácter
              </label>
              <div className="flex flex-wrap gap-3">
                {CHARACTER_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleCharacterTag(tag)}
                    className={`px-4 py-2 rounded-full border-2 transition font-medium ${
                      formData.tagsCharacter.includes(tag)
                        ? 'border-[#ec7113] bg-orange-50 text-[#ec7113]'
                        : darkMode
                          ? 'border-gray-700 text-gray-300 bg-gray-800 hover:border-gray-600'
                          : 'border-gray-300 text-gray-700 hover:border-[#ec7113]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Historia */}
          <div className={`rounded-xl shadow-sm p-6 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-200'}`}>
            <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Historia del Gatito 📖</h2>
            <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Cuéntales su historia a los adoptantes. ¿De dónde viene? ¿Por qué necesita un hogar?
            </p>
            <textarea
              value={formData.historia}
              onChange={(e) => setFormData({ ...formData, historia: e.target.value })}
              placeholder="Ej: Luna fue encontrada en la calle hace 3 meses. Es muy cariñosa, adora a los niños y jugar con juguetes de plumas. Necesita un hogar donde puedan darle mucho amor..."
              className={`w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ec7113] min-h-[200px] ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-300'}`}
            />
          </div>

          {/* Botones */}
          <div className="flex gap-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/dashboard-rescatista')}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}