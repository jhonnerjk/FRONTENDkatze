import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTheme } from '../../context/ThemeContext';
import uploadService from '../../services/uploadService';
import toast from 'react-hot-toast';

export default function ImageUploader({ onImagesUploaded, multiple = false, maxFiles = 5 }) {
  const { darkMode } = useTheme();
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) {
      toast.error('Solo se permiten imágenes válidas');
      return;
    }

    // Validar cantidad de archivos
    if (!multiple && acceptedFiles.length > 1) {
      toast.error('Solo puedes subir una imagen');
      return;
    }

    if (acceptedFiles.length + uploadedFiles.length > maxFiles) {
      toast.error(`Máximo ${maxFiles} imágenes permitidas`);
      return;
    }

    setUploading(true);

    try {
      const uploadPromises = acceptedFiles.map(async (file) => {
        // Crear preview local
        const preview = URL.createObjectURL(file);
        
        // Subir al backend
        const result = await uploadService.uploadImage(file);
        
        return {
          fileId: result.fileId,
          filename: result.filename,
          preview,
          downloadUrl: result.downloadUrl
        };
      });

      const results = await Promise.all(uploadPromises);
      
      // Agregar a lista de archivos subidos
      const newFiles = [...uploadedFiles, ...results];
      setUploadedFiles(newFiles);
      setPreviews([...previews, ...results.map(r => r.preview)]);

      // Llamar callback con los IDs de archivo para guardar en BD
      const fileIds = newFiles.map(f => f.fileId);
      onImagesUploaded(fileIds);

      toast.success(`${results.length} imagen(es) subida(s) exitosamente`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error al subir imagen');
    } finally {
      setUploading(false);
    }
  }, [uploadedFiles, previews, multiple, maxFiles, onImagesUploaded]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    multiple,
    maxFiles
  });

  const handleRemoveImage = async (index) => {
    const file = uploadedFiles[index];
    
    try {
      // Eliminar del backend
      await uploadService.deleteImage(file.fileId);
      
      // Eliminar del frontend
      const newFiles = uploadedFiles.filter((_, i) => i !== index);
      const newPreviews = previews.filter((_, i) => i !== index);
      
      setUploadedFiles(newFiles);
      setPreviews(newPreviews);
      
      // Revocar preview URL
      URL.revokeObjectURL(file.preview);
      
      // Llamar callback con IDs actualizados
      const fileIds = newFiles.map(f => f.fileId);
      onImagesUploaded(fileIds);

      toast.success('Imagen eliminada');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Error al eliminar imagen');
    }
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
          isDragActive
            ? darkMode
              ? 'border-orange-500 bg-orange-900/20'
              : 'border-[#ec7113] bg-orange-50'
            : darkMode
              ? 'border-gray-700 hover:border-orange-500 bg-gray-900'
              : 'border-gray-300 hover:border-[#ec7113] bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        <div className="space-y-2">
          <span className="text-4xl block">📸</span>
          <p className={`font-medium ${
            darkMode ? 'text-gray-300' : 'text-gray-700'
          }`}>
            {isDragActive
              ? 'Suelta las imágenes aquí'
              : 'Arrastra imágenes aquí o haz clic para seleccionar'}
          </p>
          <p className={`text-sm ${
            darkMode ? 'text-gray-500' : 'text-gray-500'
          }`}>
            {multiple 
              ? `Máximo ${maxFiles} imágenes (JPEG, PNG, GIF, WebP)`
              : 'JPEG, PNG, GIF, WebP'
            }
          </p>
        </div>
        {uploading && (
          <div className="mt-4">
            <div className="inline-block animate-spin">⏳</div>
            <p className={`text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>Subiendo...</p>
          </div>
        )}
      </div>

      {/* Previews */}
      {previews.length > 0 && (
        <div className={`grid gap-4 ${multiple ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1'}`}>
          {previews.map((preview, index) => (
            <div key={index} className="relative group">
              <img
                src={preview}
                alt={`Preview ${index + 1}`}
                className={`w-full h-32 object-cover rounded-lg border ${
                  darkMode ? 'border-gray-700' : 'border-gray-200'
                }`}
              />
              <button
                onClick={() => handleRemoveImage(index)}
                className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
