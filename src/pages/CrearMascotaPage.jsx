import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import MainLayout from '../components/Layout/MainLayout';
import Button from '../components/UI/Button';
import ImageUploader from '../components/UI/ImageUploader';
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
const GENDER_OPTIONS = [
  { value: 'Macho', emoji: '♂️', label: 'Macho' },
  { value: 'Hembra', emoji: '♀️', label: 'Hembra' },
  { value: 'Desconocido', emoji: '❓', label: 'Desconocido' }
];

export default function CrearMascotaPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    edad: 1,
    unidadEdad: 'meses',
    tamano: 'Mediano',
    genero: 'Macho',
    ubicacion: '',
    historia: '',
    imageIds: [],
    tagsHealth: [],
    tagsCharacter: [],
    raza: ''
  });

  // Validar que sea rescatista
  if (!isAuthenticated || user?.tipoUsuario !== 'Rescatista') {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto px-4 py-12 text-center">
          <p className="text-gray-600 mb-4">Solo rescatistas pueden publicar mascotas</p>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>
            Volver al Dashboard
          </Button>
        </div>
      </MainLayout>
    );
  }

  const handleImageUpload = (imageIds) => {
    setFormData({ ...formData, imageIds });
  };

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

    if (formData.imageIds.length === 0) {
      toast.error('Sube al menos una foto principal');
      return;
    }

    if (!formData.ubicacion.trim()) {
      toast.error('La ubicación es obligatoria');
      return;
    }

    setLoading(true);

    try {
      const datosEnvio = {
        nombre: formData.nombre,
        edad: formData.edad,
        unidadEdad: formData.unidadEdad,
        tipoAnimal: 'Gato',
        tamano: formData.tamano,
        genero: formData.genero,
        ubicacion: formData.ubicacion,
        historia: formData.historia,
        urlsImagenes: formData.imageIds,
        tags: {
          salud: formData.tagsHealth,
          caracter: formData.tagsCharacter
        },
        raza: formData.raza || 'Mestizo',
        estadoAdopcion: 'Disponible'
      };

      // Delay mínimo de 2.5 segundos para mostrar el spinner del gato
      await Promise.all([
        mascotaService.create(datosEnvio),
        new Promise(resolve => setTimeout(resolve, 2500))
      ]);
      
      toast.success('¡Mascota publicada exitosamente!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error al publicar:', error);
      toast.error(error.response?.data?.mensaje || 'Error al publicar la mascota');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      {loading && <LoadingSpinner message="Guardando tu mascota..." />}
      
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-4xl font-bold mb-2 ${
            darkMode ? 'text-white' : 'text-[#221810]'
          }`}>
            Publicar Mascota 🐾
          </h1>
          <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
            Comparte a tu nuevo amiguito y ayuda a encontrar su hogar perfecto
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Foto Principal */}
          <div className={`rounded-2xl shadow-lg border p-8 ${
            darkMode 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-100'
          }`}>
            <h2 className={`text-xl font-bold mb-4 ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>Foto Principal 📸</h2>
            <p className={`text-sm mb-4 ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Esta será la imagen que verán primero los adoptantes
            </p>
            <ImageUploader
              onImagesUploaded={handleImageUpload}
              multiple={false}
              maxFiles={1}
            />
          </div>

          {/* Información Básica */}
          <div className={`rounded-2xl shadow-lg border p-8 space-y-6 ${
            darkMode 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-100'
          }`}>
            <h2 className={`text-xl font-bold ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>Información Básica</h2>

            {/* Nombre */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Nombre *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Ej: Luna, Michi, Pelón..."
                className={`w-full px-5 py-3.5 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${
                  darkMode
                    ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-orange-300'
                    : 'bg-white border-gray-200 text-gray-900 focus:border-[#ec7113]'
                }`}
                required
              />
            </div>

            {/* Edad */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Edad *
              </label>
              <div className="flex gap-3">
                <input
                  type="number"
                  min="0"
                  value={formData.edad}
                  onChange={(e) => setFormData({ ...formData, edad: parseInt(e.target.value) || 0 })}
                  className={`flex-1 px-5 py-3.5 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${
                    darkMode
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-orange-300'
                      : 'bg-white border-gray-200 text-gray-900 focus:border-[#ec7113]'
                  }`}
                  placeholder="Ej: 3"
                />
                <select
                  value={formData.unidadEdad}
                  onChange={(e) => setFormData({ ...formData, unidadEdad: e.target.value })}
                  className={`px-5 py-3.5 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${
                    darkMode
                      ? 'bg-gray-900 border-gray-700 text-white focus:border-orange-300'
                      : 'bg-white border-gray-200 text-gray-900 focus:border-[#ec7113]'
                  }`}
                >
                  <option value="meses">Meses</option>
                  <option value="años">Años</option>
                </select>
              </div>
            </div>

            {/* Tamaño */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Tamaño *
              </label>
              <div className="grid grid-cols-3 gap-4">
                {SIZE_OPTIONS.map((size) => (
                  <button
                    key={size.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, tamano: size.value })}
                    className={`p-5 rounded-2xl border-2 transition-all duration-200 font-semibold text-center transform hover:scale-105 ${
                      formData.tamano === size.value
                        ? darkMode
                          ? 'border-orange-300 bg-orange-900/50 text-orange-300 shadow-lg shadow-orange-900/50'
                          : 'border-[#ec7113] bg-orange-50 text-[#ec7113] shadow-lg shadow-orange-200'
                        : darkMode
                          ? 'border-gray-700 bg-gray-900 text-gray-300 hover:border-orange-300'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-[#ec7113]'
                    }`}
                  >
                    <div className="text-4xl mb-2">{size.emoji}</div>
                    <div className="text-sm">{size.value}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Género */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Género *
              </label>
              <div className="grid grid-cols-3 gap-4">
                {GENDER_OPTIONS.map((gender) => (
                  <button
                    key={gender.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, genero: gender.value })}
                    className={`p-5 rounded-2xl border-2 transition-all duration-200 font-semibold text-center transform hover:scale-105 ${
                      formData.genero === gender.value
                        ? darkMode
                          ? 'border-orange-300 bg-orange-900/50 text-orange-300 shadow-lg shadow-orange-900/50'
                          : 'border-[#ec7113] bg-orange-50 text-[#ec7113] shadow-lg shadow-orange-200'
                        : darkMode
                          ? 'border-gray-700 bg-gray-900 text-gray-300 hover:border-orange-300'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-[#ec7113]'
                    }`}
                  >
                    <div className="text-4xl mb-2">{gender.emoji}</div>
                    <div className="text-sm">{gender.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Raza (Opcional) */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Raza (Opcional)
              </label>
              <input
                type="text"
                value={formData.raza}
                onChange={(e) => setFormData({ ...formData, raza: e.target.value })}
                placeholder="Ej: Persa, Siames, Mestizo..."
                className={`w-full px-5 py-3.5 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${
                  darkMode
                    ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-orange-300'
                    : 'bg-white border-gray-200 text-gray-900 focus:border-[#ec7113]'
                }`}
              />
            </div>

            {/* Ubicación */}
            <div>
              <label className={`block text-sm font-semibold mb-2 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Ubicación *
              </label>
              <input
                type="text"
                value={formData.ubicacion}
                onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                placeholder="Ej: San Isidro, Lima"
                className={`w-full px-5 py-3.5 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#ec7113] ${
                  darkMode
                    ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-orange-300'
                    : 'bg-white border-gray-200 text-gray-900 focus:border-[#ec7113]'
                }`}
                required
              />
            </div>
          </div>

          {/* Etiquetas Rápidas */}
          <div className={`rounded-2xl shadow-lg border p-8 space-y-6 ${
            darkMode 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-100'
          }`}>
            <h2 className={`text-xl font-bold ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>Características</h2>

            {/* Salud */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Estado de Salud
              </label>
              <div className="flex flex-wrap gap-3">
                {HEALTH_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleHealthTag(tag)}
                    className={`px-6 py-3 rounded-full border-2 transition-all duration-200 font-medium transform hover:scale-105 ${
                      formData.tagsHealth.includes(tag)
                        ? darkMode
                          ? 'border-orange-300 bg-orange-900/50 text-orange-300 shadow-md'
                          : 'border-[#ec7113] bg-orange-50 text-[#ec7113] shadow-md'
                        : darkMode
                          ? 'border-gray-700 bg-gray-900 text-gray-300 hover:border-orange-300'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-[#ec7113]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Carácter */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Carácter
              </label>
              <div className="flex flex-wrap gap-3">
                {CHARACTER_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleCharacterTag(tag)}
                    className={`px-6 py-3 rounded-full border-2 transition-all duration-200 font-medium transform hover:scale-105 ${
                      formData.tagsCharacter.includes(tag)
                        ? darkMode
                          ? 'border-orange-300 bg-orange-900/50 text-orange-300 shadow-md'
                          : 'border-[#ec7113] bg-orange-50 text-[#ec7113] shadow-md'
                        : darkMode
                          ? 'border-gray-700 bg-gray-900 text-gray-300 hover:border-orange-300'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-[#ec7113]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Historia */}
          <div className={`rounded-2xl shadow-lg border p-8 ${
            darkMode 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-100'
          }`}>
            <h2 className={`text-xl font-bold mb-4 ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>Historia del Gatito 📖</h2>
            <p className={`text-sm mb-4 ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Cuéntales su historia a los adoptantes. ¿De dónde viene? ¿Por qué necesita un hogar?
            </p>
            <textarea
              value={formData.historia}
              onChange={(e) => setFormData({ ...formData, historia: e.target.value })}
              placeholder="Ej: Luna fue encontrada en la calle hace 3 meses. Es muy cariñosa, adora a los niños y jugar con juguetes de plumas. Necesita un hogar donde puedan darle mucho amor..."
              className={`w-full px-5 py-4 rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-[#ec7113] min-h-[200px] resize-y ${
                darkMode
                  ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-orange-300'
                  : 'bg-white border-gray-200 text-gray-900 focus:border-[#ec7113]'
              }`}
            />
          </div>

          {/* Botones */}
          <div className="flex gap-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/dashboard')}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
            >
              {loading ? 'Publicando...' : 'Publicar Mascota'}
            </Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
