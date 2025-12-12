import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import Button from '../components/UI/Button';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import postService from '../services/postService';
import toast from 'react-hot-toast';

export default function CrearPostPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [texto, setTexto] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!texto.trim() && !file) return toast.error("Escribe algo o sube una foto");

    setLoading(true);
    console.log('Loading activado:', true);
    
    try {
      // Crear post
      await postService.create({
        titulo: 'Publicación de ' + new Date().toLocaleDateString('es-MX'),
        contenido: texto,
        categoria: 'General',
        imageIds: []
      });
      
      console.log('Post creado, esperando 2s...');
      // Esperar 2 segundos para mostrar el spinner del gato
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Loading desactivado');
      setLoading(false);
      toast.success('¡Publicado con éxito! 🎉');
      navigate('/comunidad');
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
      toast.error(error.response?.data?.mensaje || 'Error al publicar');
    }
  };

  return (
    <>
      {loading && <LoadingSpinner message="Publicando tu post..." />}
      <MainLayout>
        <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-extrabold text-secondary mb-8 text-center">Crear Publicación ✍️</h1>
        
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
          <form onSubmit={handleSubmit}>
            <textarea
              className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none resize-none text-lg mb-4 disabled:opacity-50"
              rows="4"
              placeholder="¿Qué está pensando tu mascota hoy?"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              disabled={loading}
            ></textarea>

            {preview && (
              <div className="relative mb-4 rounded-xl overflow-hidden border border-gray-200">
                <img src={preview} alt="Preview" className="w-full h-64 object-cover" />
                <button 
                  type="button"
                  onClick={() => { setFile(null); setPreview(null); }}
                  disabled={loading}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-red-500 transition disabled:opacity-50"
                >
                  ✖
                </button>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <label className="cursor-pointer flex items-center gap-2 text-gray-500 hover:text-primary transition font-bold px-3 py-2 rounded-lg hover:bg-orange-50 disabled:opacity-50">
                <span>📷</span>
                <span>Agregar Foto</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} disabled={loading} />
              </label>

              <Button type="submit" disabled={loading} className="shadow-lg shadow-orange-100">
                {loading ? 'Publicando...' : 'Publicar'}
              </Button>
            </div>
          </form>
        </div>
        </div>
      </MainLayout>
    </>
  );
}